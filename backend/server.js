import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { fetchAndStoreEnvironmentalData } from './services/environmentService.js';
import environmentRoutes from './routes/environment.js';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/environment', environmentRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Eco Sense API is running' });
});

// Scheduled task: Fetch and store data every 10 minutes
cron.schedule('*/10 * * * *', async () => {
  console.log('Running scheduled data collection...');
  try {
    const cities = process.env.CITIES?.split(',') || ['Lahore'];
    for (const city of cities) {
      await fetchAndStoreEnvironmentalData(city.trim());
    }
    console.log('Data collection completed');
  } catch (error) {
    console.error('Error in scheduled data collection:', error);
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Eco Sense API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});


