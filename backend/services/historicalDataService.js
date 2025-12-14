import axios from 'axios';
import prisma from '../lib/prisma.js';

/**
 * Fetch historical weather data from Open-Meteo API (FREE, no API key required)
 * Open-Meteo provides historical weather data going back many years
 */
async function fetchHistoricalWeatherData(city, startDate, endDate) {
  try {
    // First, get coordinates for the city using OpenWeather's geocoding (or use a simple lookup)
    // For simplicity, we'll use Open-Meteo's built-in city search
    // Open-Meteo uses coordinates, so we need to geocode the city first
    
    // Use a simple geocoding approach - Open-Meteo has a geocoding API too
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search`;
    const geocodeResponse = await axios.get(geocodeUrl, {
      params: {
        name: city,
        count: 1,
        language: 'en',
        format: 'json'
      }
    });

    if (!geocodeResponse.data.results || geocodeResponse.data.results.length === 0) {
      throw new Error(`City "${city}" not found`);
    }

    const location = geocodeResponse.data.results[0];
    const latitude = location.latitude;
    const longitude = location.longitude;

    // Fetch historical weather data from Open-Meteo
    const weatherUrl = `https://archive-api.open-meteo.com/v1/archive`;
    const weatherResponse = await axios.get(weatherUrl, {
      params: {
        latitude: latitude,
        longitude: longitude,
        start_date: startDate,
        end_date: endDate,
        hourly: 'temperature_2m,relative_humidity_2m,precipitation,weather_code',
        timezone: 'auto'
      }
    });

    return {
      location: location,
      weatherData: weatherResponse.data
    };
  } catch (error) {
    console.error(`Error fetching historical weather for ${city}:`, error.message);
    throw error;
  }
}

/**
 * Convert WMO weather code to condition string
 */
function getWeatherCondition(weatherCode) {
  // WMO Weather interpretation codes (WW)
  if (weatherCode === 0) return 'Clear';
  if (weatherCode <= 3) return 'Partly Cloudy';
  if (weatherCode <= 48) return 'Cloudy';
  if (weatherCode <= 67) return 'Rain';
  if (weatherCode <= 77) return 'Snow';
  if (weatherCode <= 82) return 'Rain Showers';
  if (weatherCode <= 86) return 'Snow Showers';
  if (weatherCode <= 99) return 'Thunderstorm';
  return 'Unknown';
}

/**
 * Fetch historical AQI data (mock/estimated based on weather patterns)
 * Note: Free historical AQI APIs are limited, so we'll estimate based on weather
 */
function estimateAQIFromWeather(temperature, humidity, condition) {
  // Simple estimation logic - in production, you'd use a real AQI API
  // This is a placeholder that generates reasonable AQI values
  let baseAQI = 50; // Base good air quality
  
  // Higher temperatures can indicate higher pollution
  if (temperature > 30) baseAQI += 20;
  if (temperature > 35) baseAQI += 15;
  
  // Lower humidity can indicate dust/pollution
  if (humidity < 30) baseAQI += 15;
  
  // Weather conditions affect AQI
  if (condition.toLowerCase().includes('fog') || condition.toLowerCase().includes('haze')) {
    baseAQI += 30;
  }
  
  // Add some randomness to make it realistic
  const variation = Math.floor(Math.random() * 30) - 15;
  const aqi = Math.max(20, Math.min(300, baseAQI + variation));
  
  return aqi;
}

/**
 * Populate database with historical data from Open-Meteo
 */
export async function populateHistoricalData(city, daysBack = 30) {
  try {
    console.log(`📊 Fetching historical data for ${city} (last ${daysBack} days)...`);
    
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);
    
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];
    
    const { location, weatherData } = await fetchHistoricalWeatherData(
      city,
      startDateStr,
      endDateStr
    );
    
    console.log(`✅ Fetched data for ${location.name} (${location.country})`);
    
    const hourlyData = weatherData.hourly;
    const records = [];
    
    // Process hourly data
    // For 1 year: sample every 6 hours (4 records per day = ~1,460 records per year)
    // For shorter periods: sample every 3 hours (8 records per day)
    const sampleInterval = daysBack > 90 ? 6 : 3;
    
    for (let i = 0; i < hourlyData.time.length; i += sampleInterval) {
      const timestamp = new Date(hourlyData.time[i]);
      const temperature = hourlyData.temperature_2m[i];
      const humidity = hourlyData.relative_humidity_2m[i];
      const rainfall = hourlyData.precipitation?.[i] || 0;
      const weatherCode = hourlyData.weather_code?.[i] || 0;
      
      // Convert weather code to condition string
      const condition = getWeatherCondition(weatherCode);
      
      // Estimate AQI based on weather patterns
      const aqi = estimateAQIFromWeather(temperature, humidity, condition);
      
      records.push({
        city: city,
        temperature: temperature,
        humidity: humidity,
        aqi: aqi,
        rainfall: rainfall > 0 ? rainfall : null,
        condition: condition,
        timestamp: timestamp
      });
    }
    
    console.log(`📝 Storing ${records.length} records in database...`);
    
    // Store records in database (skip duplicates based on city and timestamp)
    let storedCount = 0;
    for (const record of records) {
      try {
        // Check if record already exists
        const existing = await prisma.environmentalData.findFirst({
          where: {
            city: record.city,
            timestamp: {
              gte: new Date(record.timestamp.getTime() - 3600000), // Within 1 hour
              lte: new Date(record.timestamp.getTime() + 3600000)
            }
          }
        });
        
        if (!existing) {
          await prisma.environmentalData.create({ data: record });
          storedCount++;
        }
      } catch (error) {
        // Skip duplicate or invalid records
        continue;
      }
    }
    
    console.log(`✅ Stored ${storedCount} new records for ${city}`);
    return storedCount;
    
  } catch (error) {
    console.error(`❌ Error populating historical data for ${city}:`, error.message);
    throw error;
  }
}

/**
 * Populate historical data for multiple cities
 */
export async function populateHistoricalDataForCities(cities, daysBack = 30) {
  const results = [];
  
  for (const city of cities) {
    try {
      const count = await populateHistoricalData(city, daysBack);
      results.push({ city, count, success: true });
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      results.push({ city, count: 0, success: false, error: error.message });
    }
  }
  
  return results;
}

