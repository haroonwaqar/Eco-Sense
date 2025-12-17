import express from 'express';
import prisma from '../lib/prisma.js';
import { normalizeCity, parseNumberInRange } from '../lib/validation.js';
import { fetchAndStoreEnvironmentalData } from '../services/environmentService.js';

const router = express.Router();

// GET /api/environment?city=Lahore - Get latest environmental data
router.get('/', async (req, res) => {
  try {
    const cityResult = normalizeCity(req.query.city);
    if (!cityResult.valid) {
      return res.status(400).json({
        success: false,
        error: cityResult.message
      });
    }
    const city = cityResult.city;
    
    // Fetch fresh data from APIs (will return data even if database write fails)
    const freshData = await fetchAndStoreEnvironmentalData(city);
    
    if (!freshData) {
      throw new Error('No data returned from API');
    }
    
    // Check if this is a new city being added (by checking if we just stored it)
    // We'll add a flag to indicate if the city was successfully stored
    const responseData = {
      success: true,
      data: freshData,
      timestamp: new Date().toISOString(),
      // Warn if data wasn't persisted
      warning: freshData._warning || null,
      // Indicate if city was added to database (for chatbot to inform user)
      cityAdded: !freshData._warning // If no warning, data was stored successfully
    };
    
    res.json(responseData);
  } catch (error) {
    console.error('Error fetching environment data:', error);
    
    const city = (req.query.city || 'Lahore').trim();
    
    // Try to get fallback data from database if API fetch failed
    if (error.message?.includes('API') || error.message?.includes('fetch') || error.message?.includes('Failed to')) {
      try {
        const { getFallbackData } = await import('../services/reliabilityService.js');
        const fallbackData = await getFallbackData(city);
        
        if (fallbackData) {
          return res.json({
            success: true,
            data: fallbackData,
            timestamp: fallbackData.timestamp?.toISOString() || new Date().toISOString(),
            warning: 'Using cached data - API fetch failed'
          });
        }
      } catch (fallbackError) {
        // Fallback also failed, continue to error response
        console.error('Fallback data fetch also failed:', fallbackError.message);
      }
    }
    
    // Determine status code based on error type
    let statusCode = 500;
    if (error.message?.includes('API key') || error.message?.includes('Invalid')) {
      statusCode = 401;
    } else if (error.message?.includes('not found') || error.message?.includes('City')) {
      statusCode = 404; // City not found
    } else if (error.message?.includes('Failed to fetch') || error.message?.includes('API')) {
      statusCode = 502;
    }
    
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to fetch environment data'
    });
  }
});

// GET /api/environment/history?city=Lahore&range=7d - Get historical data
router.get('/history', async (req, res) => {
  try {
    const cityResult = normalizeCity(req.query.city);
    if (!cityResult.valid) {
      return res.status(400).json({
        success: false,
        error: cityResult.message
      });
    }
    const city = cityResult.city;
    const range = (req.query.range || '7d').trim(); // 7d, 30d, etc.
    const useAPI = req.query.useAPI === 'true'; // Option to force API fetch
    
    // Parse range (e.g., "7d" = 7 days)
    const daysParsed = parseInt(range.replace('d', '')) || 7;
    const rangeResult = parseNumberInRange(daysParsed, {
      defaultValue: 7,
      min: 1,
      max: 365,
      name: 'range',
      message: 'Invalid range. Range must be between 1 and 365 days (e.g., "7d", "30d", "365d").'
    });
    if (!rangeResult.valid) {
      return res.status(400).json({
        success: false,
        error: rangeResult.message
      });
    }
    const days = rangeResult.value;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const endDate = new Date();
    
    let historicalData = [];
    let source = 'database';
    
    // Try to fetch from OpenWeather API if:
    // 1. User explicitly requested it (useAPI=true)
    // 2. Range is more than 30 days (better to use API for long ranges)
    // Note: OpenWeather Historical API requires paid subscription
    if (useAPI || days > 30) {
      try {
        const { fetchHistoricalWeatherFromOpenWeather } = await import('../services/environmentService.js');
        const apiData = await fetchHistoricalWeatherFromOpenWeather(
          city,
          startDate.toISOString(),
          endDate.toISOString()
        );
        
        if (apiData && apiData.data && apiData.data.length > 0) {
          historicalData = apiData.data.map(item => ({
            city: city,
            temperature: item.temperature,
            humidity: item.humidity,
            aqi: item.aqi || 0,
            rainfall: item.rainfall || 0,
            condition: item.condition,
            timestamp: item.timestamp,
            // Include extended fields
            feelsLike: item.feelsLike,
            pressure: item.pressure,
            windSpeed: item.windSpeed,
            windDirection: item.windDirection,
            visibility: item.visibility,
            cloudiness: item.cloudiness,
            snow: item.snow,
            description: item.description,
            icon: item.icon
          }));
          
          source = 'openweather';
        }
      } catch (apiError) {
        // Only log if it's not a subscription issue (to avoid spam)
        if (!apiError.message?.includes('subscription') && !apiError.message?.includes('401')) {
          console.warn('OpenWeather historical API failed:', apiError.message);
        }
        // Fall through to database query
      }
    }
    
    // If no API data or API failed, try database
    if (historicalData.length === 0) {
      try {
        const dbData = await prisma.environmentalData.findMany({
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
        
        historicalData = dbData;
        source = 'database';
      } catch (dbError) {
        // Database connection failed - return empty data with error message
        console.error('Database query failed:', dbError.message);
        return res.json({
          success: true,
          data: [],
          summary: {
            averageAQI: 0,
            averageTemperature: 0,
            averageRainfall: 0,
            totalReadings: 0,
            period: `${days} days`
          },
          source: 'none',
          warning: 'Database connection unavailable. Historical data cannot be retrieved.'
        });
      }
    }
    
    // Calculate averages
    const avgAQI = historicalData.length > 0
      ? historicalData.reduce((sum, d) => sum + (d.aqi || 0), 0) / historicalData.length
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
      },
      source: source // Indicate data source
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


