import express from 'express';
import { PrismaClient } from '@prisma/client';
import { fetchAndStoreEnvironmentalData } from '../services/environmentService.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/environment?city=Lahore - Get latest environmental data
router.get('/', async (req, res) => {
  try {
    const city = req.query.city || 'Lahore';
    
    // Fetch fresh data from APIs
    const freshData = await fetchAndStoreEnvironmentalData(city);
    
    res.json({
      success: true,
      data: freshData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching environment data:', error);
    const statusCode = error.message?.includes('API key') ? 401 : 
                      error.message?.includes('Failed to fetch') ? 502 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to fetch environment data'
    });
  }
});

// GET /api/environment/history?city=Lahore&range=7d - Get historical data
router.get('/history', async (req, res) => {
  try {
    const city = req.query.city || 'Lahore';
    const range = req.query.range || '7d'; // 7d, 30d, etc.
    
    // Parse range (e.g., "7d" = 7 days)
    const days = parseInt(range.replace('d', '')) || 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const historicalData = await prisma.environmentalData.findMany({
      where: {
        city: city,
        timestamp: {
          gte: startDate
        }
      },
      orderBy: {
        timestamp: 'asc'
      }
    });
    
    // Calculate averages
    const avgAQI = historicalData.length > 0
      ? historicalData.reduce((sum, d) => sum + d.aqi, 0) / historicalData.length
      : 0;
    const avgTemp = historicalData.length > 0
      ? historicalData.reduce((sum, d) => sum + d.temperature, 0) / historicalData.length
      : 0;
    const avgRainfall = historicalData.length > 0
      ? historicalData
          .filter(d => d.rainfall !== null && d.rainfall !== undefined)
          .reduce((sum, d) => sum + (d.rainfall || 0), 0) / 
          Math.max(1, historicalData.filter(d => d.rainfall !== null && d.rainfall !== undefined).length)
      : 0;
    
    res.json({
      success: true,
      data: historicalData,
      summary: {
        averageAQI: Math.round(avgAQI),
        averageTemperature: Math.round(avgTemp * 10) / 10,
        averageRainfall: Math.round(avgRainfall * 10) / 10,
        totalReadings: historicalData.length,
        period: `${days} days`
      }
    });
  } catch (error) {
    console.error('Error fetching historical data:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch historical data'
    });
  }
});

export default router;


