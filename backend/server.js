// Import polyfills first (before any other imports that might use axios/undici)
import './lib/polyfills.js';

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
import { CONFIG, validateConfig } from './lib/config.js';
import { errorHandler, notFoundHandler, asyncHandler } from './middleware/errorHandler.js';
import { responseFormatter } from './middleware/responseFormatter.js';
import { rateLimitMiddleware } from './middleware/rateLimiter.js';
import { findPythonCommandSync } from './lib/pythonDetector.js';

dotenv.config();

const app = express();
let server = null; // Will hold the HTTP server instance
const PORT = CONFIG.PORT;

// Get the directory of the current file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to the Python chatbot backend
const chatbotPath = join(__dirname, '..', 'Chatbot', 'backend');
const chatbotHandlerFile = join(chatbotPath, 'chat_handler.py');

// Detect Python command at startup (cached)
let pythonCommand = null;

// Try to update PATH to include common Nixpacks Python locations
try {
  const currentPath = process.env.PATH || '';
  const nixPaths = [
    '/nix/store',
    '/usr/bin',
    '/usr/local/bin',
  ];
  
  // Add Nix paths to PATH if not already present
  let updatedPath = currentPath;
  for (const nixPath of nixPaths) {
    if (!currentPath.includes(nixPath)) {
      updatedPath = `${nixPath}:${updatedPath}`;
    }
  }
  if (updatedPath !== currentPath) {
    process.env.PATH = updatedPath;
    console.log('🔧 Updated PATH to include Nixpacks Python locations');
  }
} catch (e) {
  // Ignore PATH update errors
}

// Function to attempt manual Python installation
async function tryInstallPython() {
  try {
    console.log('🔧 Attempting to install Python manually...');
    const installScript = join(__dirname, '..', 'install-python.sh');
    const { execSync } = await import('child_process');
    
    // Make script executable and run it
    execSync(`chmod +x ${installScript}`, { timeout: 5000 });
    const result = execSync(`bash ${installScript}`, { 
      encoding: 'utf8', 
      timeout: 60000,
      stdio: 'pipe'
    });
    console.log('📦 Python installation output:', result);
    return true;
  } catch (error) {
    console.warn('⚠️  Manual Python installation failed:', error.message);
    return false;
  }
}

try {
  pythonCommand = findPythonCommandSync();
  if (pythonCommand) {
    console.log(`✅ Python detected: ${pythonCommand}`);
    // Verify Python is accessible
    try {
      const version = execSync(`${pythonCommand} --version`, { encoding: 'utf8', timeout: 2000 });
      console.log(`   Version: ${version.trim()}`);
      
      // Check if it's a full path or command
      if (pythonCommand.includes('/')) {
        console.log(`   Using full path: ${pythonCommand}`);
      }
    } catch (e) {
      console.warn(`   ⚠️  Warning: Python found but not executable: ${e.message}`);
    }
  } else {
    console.warn('⚠️  Python not found. Attempting manual installation...');
    
    // Try to install Python manually (only in Railway/production)
    if (process.env.NODE_ENV === 'production' || process.env.RAILWAY_ENVIRONMENT) {
      const installed = await tryInstallPython();
      if (installed) {
        // Retry detection after installation
        pythonCommand = findPythonCommandSync();
        if (pythonCommand) {
          console.log(`✅ Python installed and detected: ${pythonCommand}`);
        }
      }
    }
    
    if (!pythonCommand) {
      console.warn('⚠️  Python not found. Chatbot will be unavailable.');
      console.warn('💡 For Railway: Ensure service root directory is set to root (not backend/)');
      console.warn('💡 This allows Railway to detect nixpacks.toml and install Python');
      console.warn('💡 Check Railway Settings → Root Directory should be empty or "/"');
      console.warn('💡 Check Railway build logs for Python installation messages');
      console.warn(`💡 Current PATH: ${process.env.PATH?.substring(0, 200)}...`);
    }
  }
} catch (error) {
  console.warn('⚠️  Error detecting Python:', error.message);
}

// Middleware
// CORS configuration - allow frontend origins
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // In development, allow all origins
    if (CONFIG.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    // In production, check against allowed origins
    const isAllowed = CONFIG.ALLOWED_ORIGINS.some(allowedOrigin => {
      // Exact match
      if (origin === allowedOrigin) return true;
      // Wildcard support (e.g., "https://*.vercel.app")
      if (allowedOrigin.includes('*')) {
        const pattern = allowedOrigin.replace(/\*/g, '.*');
        const regex = new RegExp(`^${pattern}$`);
        return regex.test(origin);
      }
      // Auto-allow Vercel preview deployments if production Vercel URL is configured
      // This handles preview deployments like "https://project-xyz.vercel.app" 
      // when production URL like "https://project.vercel.app" is in allowed origins
      if (allowedOrigin.includes('.vercel.app') && origin.includes('.vercel.app')) {
        return true;
      }
      return false;
    });
    
    if (isAllowed) {
      callback(null, true);
    } else {
      console.warn(`CORS: Blocked origin "${origin}". Allowed origins: ${CONFIG.ALLOWED_ORIGINS.join(', ')}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Limit JSON payloads to reduce abuse
app.use(express.json({ limit: CONFIG.JSON_PAYLOAD_LIMIT }));

// Add response formatting helpers
app.use(responseFormatter);

// Routes
app.use('/api/environment', environmentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/feedback', feedbackRoutes);

// Chat API - calls Python script directly (must be before 404 handler)
app.post('/api/chat', 
  // Rate limiting middleware
  rateLimitMiddleware({
    limit: CONFIG.CHAT_RATE_LIMIT,
    message: 'Rate limit exceeded for chat endpoint',
  }),
  asyncHandler(async (req, res, next) => {
    // Optional shared secret to protect chatbot from open abuse
    const configuredToken = CONFIG.CHAT_API_TOKEN;
    if (configuredToken) {
      const provided = req.headers['x-chat-token'] || req.query.token;
      if (!provided || provided !== configuredToken) {
        return res.status(401).json({ error: 'Unauthorized chat request' });
      }
    }
    
    // Check if chatbot is enabled
    if (process.env.ENABLE_CHATBOT === 'false') {
      return res.status(503).json({
        error: 'Chat service unavailable',
        detail: 'Chatbot is disabled. Set ENABLE_CHATBOT=true to enable.',
      });
    }
    
    // Check if Python is available
    if (!pythonCommand) {
      // Try to detect Python again (in case it was installed after startup)
      const detectedPython = findPythonCommandSync();
      if (detectedPython) {
        pythonCommand = detectedPython;
        console.log(`✅ Python detected on request: ${pythonCommand}`);
      } else {
        return res.status(503).json({
          error: 'Chat service unavailable',
          detail: 'Python 3.8+ is required but not found. Please install Python and ensure it is in PATH. For Railway deployment, ensure Python is installed via nixpacks.toml or buildpack.',
        });
      }
    }
    
    const { message } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message cannot be empty' });
    }
    
    try {
      
      // Prepare input JSON
      const inputData = JSON.stringify({ message: message.trim() });
      
      // Call Python script directly using spawn with stdin
      const response = await new Promise((resolve, reject) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/0ee07657-28e5-4e17-948e-cf6823c6574b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'server.js:236',message:'spawn python start',data:{pythonCommand,chatbotHandlerFile,chatbotPath},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1'})}).catch(()=>{});
        // #endregion
        const pythonProcess = spawn(pythonCommand, [chatbotHandlerFile], {
          cwd: chatbotPath,
          stdio: ['pipe', 'pipe', 'pipe'],
        });
        
        let stdout = '';
        let stderr = '';
        
        // Set timeout
        const timeout = setTimeout(() => {
          pythonProcess.kill('SIGTERM');
          reject(new Error('Chatbot response timeout'));
        }, CONFIG.LONG_API_TIMEOUT);
        
        // Collect stdout
        pythonProcess.stdout.on('data', (data) => {
          stdout += data.toString();
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/0ee07657-28e5-4e17-948e-cf6823c6574b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'server.js:251',message:'python stdout chunk',data:{chunk:data.toString().slice(0,500)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H3'})}).catch(()=>{});
          // #endregion
        });
        
        // Collect stderr
        pythonProcess.stderr.on('data', (data) => {
          stderr += data.toString();
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/0ee07657-28e5-4e17-948e-cf6823c6574b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'server.js:257',message:'python stderr chunk',data:{chunk:data.toString().slice(0,500)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H2'})}).catch(()=>{});
          // #endregion
        });
        
        // Handle process completion
        pythonProcess.on('close', (code, signal) => {
          clearTimeout(timeout);
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/0ee07657-28e5-4e17-948e-cf6823c6574b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'server.js:261',message:'python close',data:{code,signal,stdoutLen:stdout.length,stderrLen:stderr.length,stderr:stderr.slice(0,1000)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H4'})}).catch(()=>{});
          // #endregion
          
          if (code !== 0) {
            reject(new Error(`Python script exited with code ${code}: ${stderr || 'Unknown error'}`));
            return;
          }
          
          // Log warnings but don't fail
          if (stderr && !stderr.includes('Warning')) {
            console.warn('Python script stderr:', stderr);
          }
          
          try {
            const parsed = JSON.parse(stdout.trim());
            resolve(parsed);
          } catch (parseError) {
            console.error('Failed to parse Python response:', stdout);
            reject(new Error('Invalid response from chatbot'));
          }
        });
        
        // Handle errors
        pythonProcess.on('error', (error) => {
          clearTimeout(timeout);
          if (error.code === 'ENOENT') {
            reject(new Error('Python is not installed or not found in PATH'));
          } else {
            reject(error);
          }
        });
        
        // Send input data
        pythonProcess.stdin.write(inputData);
        pythonProcess.stdin.end();
      });
      
      // Check for errors in response
      if (response.error) {
        return res.status(500).json({
          error: response.error,
          detail: 'Error generating chatbot response',
        });
      }
      
      // Return successful response
      res.json({
        reply: response.reply || '',
        metadata: response.metadata || null,
      });
      
    } catch (error) {
      console.error('Error calling chatbot:', error.message);
      
      // Handle specific error cases
      if (error.code === 'ENOENT' || error.message?.includes('not found in PATH')) {
        // Clear cached Python command to force re-detection
        pythonCommand = null;
        return res.status(503).json({
          error: 'Chat service unavailable',
          detail: 'Python is not installed or not found in PATH. Please install Python 3.8+ and ensure it is accessible. For Railway deployment, ensure Python is installed via nixpacks.toml or buildpack.',
        });
      }
      
      if (error.code === 'ETIMEDOUT' || error.signal === 'SIGTERM') {
        return res.status(504).json({
          error: 'Chat service timeout',
          detail: 'The chatbot took too long to respond. Please try again.',
        });
      }
      
      // Generic error
      return res.status(500).json({
        error: 'Error generating chatbot response',
        detail: error.message || 'Unknown error occurred',
      });
    }
  })
);

// 404 handler (must be after all routes)
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Eco Sense API is running' });
});

// Track running cron jobs to avoid overlaps
let isCollectingData = false;
let isCheckingStale = false;
let isFetchingPMD = false;

// Scheduled task: Fetch and store data every 10 minutes
cron.schedule(CONFIG.DATA_COLLECTION_CRON, async () => {
  if (isCollectingData) return;
  isCollectingData = true;
  try {
    if (process.env.NODE_ENV !== 'production') {
      console.log('Running scheduled data collection...');
    }
    const cities = CONFIG.DEFAULT_CITIES;
    for (const city of cities) {
      await fetchAndStoreEnvironmentalData(city.trim());
    }
    if (process.env.NODE_ENV !== 'production') {
      console.log('Data collection completed');
    }
  } catch (error) {
    console.error('Error in scheduled data collection:', error);
  } finally {
    isCollectingData = false;
  }
});

// Scheduled task: Check and mark stale data every 5 minutes
cron.schedule(CONFIG.STALE_CHECK_CRON, async () => {
  if (isCheckingStale) return;
  isCheckingStale = true;
  try {
    await checkAndMarkStaleData();
  } catch (error) {
    // Silently fail if DB is unavailable - this is not critical
    if (!error.message?.includes('Can\'t reach database')) {
      console.error('Error checking stale data:', error);
    }
  } finally {
    isCheckingStale = false;
  }
});

// Scheduled task: Fetch PMD alerts every 30 minutes
cron.schedule(CONFIG.PMD_ALERTS_CRON, async () => {
  if (isFetchingPMD) return;
  isFetchingPMD = true;
  try {
    if (process.env.NODE_ENV !== 'production') {
      console.log('Fetching PMD weather alerts...');
    }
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
  } finally {
    isFetchingPMD = false;
  }
});

// Chatbot is now integrated directly - no separate server needed
// Python scripts are called on-demand when /api/chat is accessed

// Test database connection (non-blocking - server will start even if DB fails)
async function startServer() {
  // Validate configuration
  const configWarnings = validateConfig();
  configWarnings.forEach(warning => console.warn(warning));
  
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
  server = app.listen(PORT, () => {
    console.log(`🚀 Eco Sense API server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`💬 Chat API: http://localhost:${PORT}/api/chat`);
    console.log(`🌍 Environment API: http://localhost:${PORT}/api/environment`);
    
    // Chatbot is integrated directly - Python scripts called on-demand
    if (process.env.ENABLE_CHATBOT !== 'false') {
      if (pythonCommand) {
        console.log(`🤖 Chatbot: Integrated (Python: ${pythonCommand})`);
      } else {
        console.log(`⚠️  Chatbot: Python not found - chatbot will be unavailable`);
        console.log(`💡 Install Python 3.8+ or set ENABLE_CHATBOT=false to disable`);
      }
    } else {
      console.log(`⚠️  Chatbot: Disabled (set ENABLE_CHATBOT=true to enable)`);
    }
  });
}

// Start the server
startServer();

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`🛑 Received ${signal}, shutting down gracefully...`);
  
  // Stop accepting new requests
  if (server) {
    server.close(() => {
      console.log('✅ HTTP server closed');
    });
  }
  
  // No chatbot process to kill - it's integrated directly
  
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


