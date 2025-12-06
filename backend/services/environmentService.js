import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import { checkAndCreateAlerts } from './alertService.js';

const prisma = new PrismaClient();

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const AQICN_API_KEY = process.env.AQICN_API_KEY || 'demo'; // AQICN has a demo token

if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === 'your_openweather_api_key_here') {
  console.warn('⚠️  WARNING: OPENWEATHER_API_KEY is not set or is using placeholder value');
  console.warn('   Weather data fetching will fail. Please set a valid API key in .env file');
}

/**
 * Fetch weather data from OpenWeather API
 */
async function fetchWeatherData(city) {
  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        q: city,
        appid: OPENWEATHER_API_KEY,
        units: 'metric'
      }
    });
    
    // Get rainfall from rain object if available (OpenWeather provides this)
    const rainfall = response.data.rain?.['1h'] || response.data.rain?.['3h'] || 0;
    
    return {
      temperature: response.data.main.temp,
      humidity: response.data.main.humidity,
      condition: response.data.weather[0].main,
      description: response.data.weather[0].description,
      rainfall: rainfall
    };
  } catch (error) {
    console.error('Error fetching weather data:', error.message);
    throw new Error('Failed to fetch weather data');
  }
}

/**
 * Fetch AQI data from AQICN API
 */
async function fetchAQIData(city) {
  try {
    // AQICN uses a different endpoint format
    // For demo purposes, we'll use a simplified approach
    // In production, you'd need to get the station token for the city
    const response = await axios.get(`https://api.waqi.info/feed/${city}/`, {
      params: {
        token: AQICN_API_KEY
      }
    });
    
    if (response.data.status === 'ok' && response.data.data) {
      return {
        aqi: response.data.data.aqi || 0,
        aqiStatus: getAQIStatus(response.data.data.aqi || 0)
      };
    } else {
      // Fallback: Generate a mock AQI if API fails (for development)
      console.warn('AQI API returned no data, using fallback');
      return {
        aqi: Math.floor(Math.random() * 150) + 50, // Mock AQI between 50-200
        aqiStatus: 'moderate'
      };
    }
  } catch (error) {
    console.error('Error fetching AQI data:', error.message);
    // Fallback for development
    return {
      aqi: Math.floor(Math.random() * 150) + 50,
      aqiStatus: 'moderate'
    };
  }
}

/**
 * Get AQI status based on AQI value
 */
function getAQIStatus(aqi) {
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'moderate';
  if (aqi <= 150) return 'unhealthy-sensitive';
  if (aqi <= 200) return 'unhealthy';
  if (aqi <= 300) return 'very-unhealthy';
  return 'hazardous';
}

/**
 * Get AQI color based on AQI value
 */
export function getAQIColor(aqi) {
  if (aqi <= 50) return '#00E400'; // Green
  if (aqi <= 100) return '#FFFF00'; // Yellow
  if (aqi <= 150) return '#FF7E00'; // Orange
  if (aqi <= 200) return '#FF0000'; // Red
  if (aqi <= 300) return '#8F3F97'; // Purple
  return '#7E0023'; // Maroon
}

/**
 * Fetch and merge data from both APIs, then store in database
 */
export async function fetchAndStoreEnvironmentalData(city) {
  try {
    // Fetch data from both APIs in parallel
    const [weatherData, aqiData] = await Promise.all([
      fetchWeatherData(city),
      fetchAQIData(city)
    ]);
    
    // Merge data
    const environmentalData = {
      city: city,
      temperature: weatherData.temperature,
      humidity: weatherData.humidity,
      aqi: aqiData.aqi,
      rainfall: weatherData.rainfall || 0,
      condition: weatherData.condition,
      timestamp: new Date(),
      isStale: false
    };
    
    // Store in database
    const storedData = await prisma.environmentalData.create({
      data: environmentalData
    });
    
    // Check for alerts and create them
    try {
      await checkAndCreateAlerts(storedData);
    } catch (error) {
      console.error('Error checking alerts:', error);
      // Don't fail the whole operation if alert creation fails
    }
    
    return {
      ...storedData,
      aqiStatus: aqiData.aqiStatus,
      aqiColor: getAQIColor(aqiData.aqi),
      description: weatherData.description
    };
  } catch (error) {
    console.error('Error in fetchAndStoreEnvironmentalData:', error);
    throw error;
  }
}


