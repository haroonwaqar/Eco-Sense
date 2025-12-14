import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';
import prisma from './lib/prisma.js';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import axios from 'axios';
import { fetchAndStoreEnvironmentalData } from './services/environmentService.js';
import environmentRoutes from './routes/environment.js';
import alertRoutes from './routes/alerts.js';
import feedbackRoutes from './routes/feedback.js';
import { checkAndMarkStaleData } from './services/reliabilityService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CHATBOT_PORT = process.env.CHATBOT_PORT || 8001;

// Get the directory of the current file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to the Python chatbot backend
const chatbotPath = join(__dirname, '..', 'Chatbot', 'backend');
const chatbotMainFile = join(chatbotPath, 'main.py');

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/environment', environmentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/feedback', feedbackRoutes);

// Chat API proxy - forward requests to Python FastAPI server
app.post('/api/chat', async (req, res) => {
  try {
    const response = await axios.post(`http://localhost:${CHATBOT_PORT}/chat`, req.body, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 second timeout for AI responses
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error proxying chat request:', error.message);
    if (error.code === 'ECONNREFUSED') {
      res.status(503).json({
        error: 'Chat service unavailable',
        detail: 'The chatbot backend is not running. Please check the server logs.',
      });
    } else if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({
        error: 'Chat service error',
        detail: error.message,
      });
    }
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Eco Sense API is running' });
});

// Scheduled task: Fetch and store data every 10 minutes
cron.schedule('*/10 * * * *', async () => {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Running scheduled data collection...');
  }
  try {
    const cities = process.env.CITIES?.split(',') || ['Lahore'];
    for (const city of cities) {
      await fetchAndStoreEnvironmentalData(city.trim());
    }
    if (process.env.NODE_ENV !== 'production') {
      console.log('Data collection completed');
    }
  } catch (error) {
    console.error('Error in scheduled data collection:', error);
  }
});

// Scheduled task: Check and mark stale data every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  try {
    await checkAndMarkStaleData();
  } catch (error) {
    // Silently fail if DB is unavailable - this is not critical
    if (!error.message?.includes('Can\'t reach database')) {
      console.error('Error checking stale data:', error);
    }
  }
});

// Scheduled task: Fetch PMD alerts every 30 minutes
cron.schedule('*/30 * * * *', async () => {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Fetching PMD weather alerts...');
  }
  try {
    const { storePMDAlerts } = await import('./services/pmdAlertsService.js');
    const stored = await storePMDAlerts();
    if (process.env.NODE_ENV !== 'production' && stored.length > 0) {
      console.log(`✅ Stored ${stored.length} PMD alerts`);
    }
  } catch (error) {
    // Don't crash if PMD alerts fail - it's a nice-to-have feature
    if (process.env.NODE_ENV !== 'production') {
      console.warn('Could not fetch PMD alerts:', error.message);
    }
  }
});

// Start Python chatbot server
let chatbotProcess = null;

function startChatbotServer() {
  // Skip chatbot in production (Railway deployment)
  // Chatbot should be deployed separately or use a different service
  if (process.env.NODE_ENV === 'production' || process.env.RAILWAY_ENVIRONMENT) {
    console.log('⚠️  Chatbot server disabled in production');
    console.log('💡 Deploy chatbot separately or use a cloud service for AI features');
    return;
  }

  console.log('🤖 Starting chatbot backend...');
  
  // Check if Python is available
  const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';
  
  try {
    chatbotProcess = spawn(pythonCommand, ['-m', 'uvicorn', 'main:app', '--host', '0.0.0.0', '--port', CHATBOT_PORT.toString()], {
      cwd: chatbotPath,
      stdio: 'inherit',
      shell: true,
    });

    chatbotProcess.on('error', (error) => {
      console.error('❌ Failed to start chatbot server:', error.message);
      console.error('⚠️  Chatbot features will be unavailable, but main API will continue running');
      console.error('💡 To fix: Make sure Python and uvicorn are installed. Run: pip install -r requirements.txt');
      chatbotProcess = null; // Don't try to restart if spawn failed
    });

    chatbotProcess.on('exit', (code) => {
      if (code !== null && code !== 0 && chatbotProcess !== null) {
        console.error(`❌ Chatbot server exited with code ${code}`);
        console.log('🔄 Attempting to restart chatbot server in 5 seconds...');
        chatbotProcess = null;
        setTimeout(startChatbotServer, 5000);
      }
    });

    // Wait a bit for the server to start
    setTimeout(() => {
      if (chatbotProcess && !chatbotProcess.killed && process.env.NODE_ENV !== 'production') {
        console.log(`✅ Chatbot backend should be running on port ${CHATBOT_PORT}`);
      }
    }, 2000);
  } catch (error) {
    console.error('❌ Error starting chatbot server:', error.message);
    console.error('⚠️  Chatbot features will be unavailable, but main API will continue running');
  }
}

// Test database connection (non-blocking - server will start even if DB fails)
async function startServer() {
  // Try to connect to database, but don't block server startup
  console.log('🔍 Testing database connection...');
  try {
    await prisma.$connect();
    console.log('✅ Database connection successful!');
  } catch (error) {
    console.warn('⚠️  Database connection failed:', error.message);
    console.warn('⚠️  Server will continue running, but data persistence will be disabled');
    console.warn('💡 Live data from APIs will still be available');
    console.warn('\n💡 To fix database connection:');
    console.warn('1. Check your DATABASE_URL in .env file');
    console.warn('2. Verify Neon database is active (may auto-pause if idle)');
    console.warn('3. Test connection: npm run test:connection');
    console.warn('4. If using pooler, make sure pgbouncer=true is in the URL');
    // Continue anyway - API routes handle DB failures gracefully
  }
  
  // Start Express server (always, even if DB connection failed)
  app.listen(PORT, () => {
    console.log(`🚀 Eco Sense API server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`💬 Chat API: http://localhost:${PORT}/api/chat`);
    console.log(`🌍 Environment API: http://localhost:${PORT}/api/environment`);
    
    // Start the Python chatbot server (non-blocking)
    startChatbotServer();
  });
}

// Start the server
startServer();

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`🛑 Received ${signal}, shutting down gracefully...`);
  
  // Stop accepting new requests
  if (app) {
    app.close(() => {
      console.log('✅ HTTP server closed');
    });
  }
  
  // Kill chatbot process
  if (chatbotProcess && !chatbotProcess.killed) {
    chatbotProcess.kill('SIGTERM');
    // Give it a moment to shut down gracefully
    setTimeout(() => {
      if (!chatbotProcess.killed) {
        chatbotProcess.kill('SIGKILL');
      }
      console.log('✅ Chatbot server stopped');
    }, 2000);
  }
  
  // Disconnect from database
  try {
    await prisma.$disconnect();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('Error disconnecting from database:', error);
  }
  
  // Exit process
  setTimeout(() => {
    process.exit(0);
  }, 1000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  shutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't exit on unhandled rejection, just log it
});


