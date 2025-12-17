import axios from 'axios';
import prisma from '../lib/prisma.js';
import { checkAndCreateAlerts } from './alertService.js';
import { isPakistaniCity } from '../lib/cities.js';

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const AQICN_API_KEY = process.env.AQICN_API_KEY || '9f1103726093bd307fee7132a2fc6bd3871ee23b';

/**
 * Get coordinates for a city using OpenWeather Geocoding API
 */
async function getCityCoordinates(city) {
  try {
    const response = await axios.get('http://api.openweathermap.org/geo/1.0/direct', {
      params: {
        q: city,
        limit: 1,
        appid: OPENWEATHER_API_KEY
      }
    });
    
    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
      const location = response.data[0];
      if (location && typeof location.lat === 'number' && typeof location.lon === 'number') {
        return {
          lat: location.lat,
          lon: location.lon,
          name: location.name || city,
          country: location.country || 'Unknown'
        };
      }
    }
    throw new Error(`City "${city}" not found. Please check the spelling or try a different city name.`);
  } catch (error) {
    // If it's already our custom error, re-throw it
    if (error.message?.includes('not found')) {
      throw error;
    }
    // Check for API key errors
    if (error.response?.status === 401) {
      throw new Error('Invalid OpenWeather API key. Please check your API configuration.');
    }
    console.error('Error geocoding city:', error.message);
    throw new Error(`City "${city}" not found. Please check the spelling or try a different city name.`);
  }
}

/**
 * Fetch historical weather data from OpenWeather Historical API
 * OpenWeather provides historical data for up to 1 year back
 */
export async function fetchHistoricalWeatherFromOpenWeather(city, startDate, endDate) {
  try {
    // Get city coordinates
    const coords = await getCityCoordinates(city);
    
    // Calculate number of days - ensure dates are in the past
    let start = new Date(startDate);
    let end = new Date(endDate);
    const now = new Date();
    
    // Ensure we don't request future dates
    if (end > now) {
      end = new Date(now.getTime() - 24 * 60 * 60 * 1000); // Yesterday at latest
    }
    if (start > now) {
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // Default to 7 days ago
    }
    
    // Ensure start is before end
    if (start >= end) {
      start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
    
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    // Limit to reasonable number of days to avoid rate limits
    const maxDays = Math.min(Math.max(1, daysDiff), 30);
    const historicalData = [];
    
    // Sample dates - for longer ranges, sample every few days
    const sampleInterval = daysDiff > 30 ? Math.ceil(daysDiff / 30) : 1;
    
    for (let i = 0; i < maxDays; i += sampleInterval) {
      try {
        const date = new Date(start);
        date.setDate(date.getDate() + i);
        
        // Don't fetch future dates or dates beyond end
        if (date > now || date > end) break;
        
        // Use OpenWeather Historical Weather Data API (One Call API 3.0)
        // This requires a paid subscription - will return 401 if not available
        const timestamp = Math.floor(date.getTime() / 1000);
        
        const response = await axios.get('https://api.openweathermap.org/data/3.0/onecall/timemachine', {
          params: {
            lat: coords.lat,
            lon: coords.lon,
            dt: timestamp,
            appid: OPENWEATHER_API_KEY,
            units: 'metric'
          },
          timeout: 10000
        });
        
        const data = response.data;
        // One Call API 3.0 returns data in 'data' array
        // If no data available, skip this date
        if (!data || !data.data || !Array.isArray(data.data) || data.data.length === 0) {
          continue;
        }
        const current = data.data[0]; // Get the first/closest data point
        
        // Validate current data structure
        if (!current || typeof current.temp !== 'number' || !current.weather || !Array.isArray(current.weather) || current.weather.length === 0) {
          continue;
        }
        
        // Also try to get air pollution data for that date
        let pollutionData = null;
        try {
          const pollutionResponse = await axios.get('http://api.openweathermap.org/data/2.5/air_pollution/history', {
            params: {
              lat: coords.lat,
              lon: coords.lon,
              start: timestamp,
              end: timestamp + 86400, // 24 hours later
              appid: OPENWEATHER_API_KEY
            }
          });
          
          if (pollutionResponse.data.list && pollutionResponse.data.list.length > 0) {
            const pollution = pollutionResponse.data.list[0];
            // OpenWeather level 5 represents "Very Poor" which covers 201-500 on standard AQI scale
            // Using 400 as a representative value for level 5 to allow values above 300
            const aqiMap = { 1: 50, 2: 100, 3: 150, 4: 200, 5: 400 };
            pollutionData = {
              aqi: aqiMap[pollution.main.aqi] || 100,
              components: pollution.components
            };
          }
        } catch (pollutionError) {
          // Air pollution history might not be available for all dates
          console.warn(`Air pollution data not available for ${date.toISOString()}`);
        }
        
        historicalData.push({
          timestamp: new Date(date),
          temperature: current.temp,
          feelsLike: current.feels_like,
          humidity: current.humidity,
          pressure: current.pressure,
          condition: current.weather[0].main,
          description: current.weather[0].description,
          icon: current.weather[0].icon,
          windSpeed: current.wind_speed || 0,
          windDirection: current.wind_deg || 0,
          cloudiness: current.clouds || 0,
          visibility: current.visibility ? current.visibility / 1000 : null,
          rainfall: current.rain?.['1h'] || current.rain?.['3h'] || 0,
          snow: current.snow?.['1h'] || current.snow?.['3h'] || 0,
          aqi: pollutionData?.aqi || null,
          aqiComponents: pollutionData?.components || null,
          sunrise: current.sunrise ? new Date(current.sunrise * 1000) : null,
          sunset: current.sunset ? new Date(current.sunset * 1000) : null
        });
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (error) {
        // If we get 401, the API subscription doesn't include historical data
        if (error.response?.status === 401) {
          console.warn('⚠️  OpenWeather Historical API requires paid subscription (401 Unauthorized)');
          console.warn('   Falling back to database or alternative data source');
          // Stop trying - all requests will fail with 401
          break;
        }
        // For other errors, log and continue
        if (process.env.NODE_ENV !== 'production') {
          console.warn(`Failed to fetch historical data for ${date.toISOString()}:`, error.message);
        }
      }
    }
    
    // If we got no data (likely due to 401), throw error to trigger fallback
    if (historicalData.length === 0) {
      throw new Error('OpenWeather Historical API not available - requires paid subscription');
    }
    
    return {
      city: city,
      location: coords,
      data: historicalData
    };
  } catch (error) {
    // If it's a subscription issue, provide helpful message
    if (error.message?.includes('401') || error.message?.includes('subscription')) {
      throw new Error('Historical weather data requires OpenWeather paid subscription. Using database instead.');
    }
    console.error('Error fetching historical weather from OpenWeather:', error.message);
    throw error;
  }
}

if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === 'your_openweather_api_key_here') {
  console.warn('⚠️  WARNING: OPENWEATHER_API_KEY is not set or is using placeholder value');
  console.warn('   Weather data fetching will fail. Please set a valid API key in .env file');
}

/**
 * Fetch comprehensive weather data from OpenWeather API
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
    
    const data = response.data;
    const main = data.main;
    const weather = data.weather[0];
    const wind = data.wind || {};
    const clouds = data.clouds || {};
    const sys = data.sys || {};
    
    // Get rainfall from rain object if available
    const rainfall = data.rain?.['1h'] || data.rain?.['3h'] || 0;
    
    return {
      // Basic data
      temperature: main.temp,
      feelsLike: main.feels_like,
      humidity: main.humidity,
      pressure: main.pressure, // hPa
      seaLevel: main.sea_level,
      groundLevel: main.grnd_level,
      tempMin: main.temp_min,
      tempMax: main.temp_max,
      
      // Weather condition
      condition: weather.main,
      description: weather.description,
      icon: weather.icon,
      
      // Wind data
      windSpeed: wind.speed || 0, // m/s
      windDirection: wind.deg || 0, // degrees
      windGust: wind.gust || 0, // m/s
      
      // Visibility and clouds
      visibility: data.visibility ? data.visibility / 1000 : null, // Convert to km
      cloudiness: clouds.all || 0, // percentage
      
      // Precipitation
      rainfall: rainfall,
      snow: data.snow?.['1h'] || data.snow?.['3h'] || 0,
      
      // Location and time
      city: data.name,
      country: sys.country,
      sunrise: sys.sunrise ? new Date(sys.sunrise * 1000) : null,
      sunset: sys.sunset ? new Date(sys.sunset * 1000) : null,
      timezone: data.timezone || 0,
      
      // Coordinates
      latitude: data.coord?.lat,
      longitude: data.coord?.lon
    };
  } catch (error) {
    // Check if it's a city not found error (404)
    if (error.response?.status === 404) {
      throw new Error(`City "${city}" not found. Please check the spelling or try a different city name.`);
    }
    // Check if it's an API key error
    if (error.response?.status === 401) {
      throw new Error('Invalid OpenWeather API key. Please check your API configuration.');
    }
    console.error('Error fetching weather data:', error.message);
    throw new Error(`Failed to fetch weather data for "${city}": ${error.message}`);
  }
}

/**
 * Fetch air pollution data from OpenWeather Air Pollution API
 */
async function fetchAirPollutionData(lat, lon) {
  try {
    const response = await axios.get('http://api.openweathermap.org/data/2.5/air_pollution', {
      params: {
        lat: lat,
        lon: lon,
        appid: OPENWEATHER_API_KEY
      }
    });
    
    const airQuality = response.data.list[0];
    const components = airQuality.components;
    const main = airQuality.main;
    
    // Convert OpenWeather AQI (1-5) to standard AQI (0-500)
    // OpenWeather level 5 represents "Very Poor" which covers 201-500 on standard AQI scale
    // Using 400 as a representative value for level 5 to allow values above 300
    const aqiMap = {
      1: 50,   // Good (0-50)
      2: 100,  // Fair (51-100)
      3: 150,  // Moderate (101-150)
      4: 200,  // Poor (151-200)
      5: 400   // Very Poor (201-500) - using 400 to represent upper range
    };
    
    return {
      aqi: aqiMap[main.aqi] || 100,
      aqiLevel: main.aqi, // 1-5 scale
      components: {
        co: components.co,           // Carbon monoxide (μg/m³)
        no: components.no,           // Nitrogen monoxide (μg/m³)
        no2: components.no2,          // Nitrogen dioxide (μg/m³)
        o3: components.o3,            // Ozone (μg/m³)
        so2: components.so2,          // Sulphur dioxide (μg/m³)
        pm2_5: components.pm2_5,      // PM2.5 (μg/m³)
        pm10: components.pm10,         // PM10 (μg/m³)
        nh3: components.nh3            // Ammonia (μg/m³)
      },
      timestamp: new Date(airQuality.dt * 1000)
    };
  } catch (error) {
    console.warn('Error fetching air pollution data:', error.message);
    // Return null if API fails - we'll use fallback AQI
    return null;
  }
}

/**
 * Fetch national weather alerts from OpenWeather API or NWS API (fallback)
 * Returns alerts from National Weather Service and other official sources
 * 
 * Note: One Call API 3.0 includes alerts, but may not be in all student packages.
 * Falls back to free NWS API for US locations if OpenWeather unavailable.
 */
export async function fetchNationalWeatherAlerts(lat, lon) {
  // Try One Call API 3.0 first (Student plan should include this)
  try {
    const response = await axios.get('https://api.openweathermap.org/data/3.0/onecall', {
      params: {
        lat: lat,
        lon: lon,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        exclude: 'minutely,daily' // We only need current and alerts
      },
      timeout: 10000
    });
    
    const alerts = response.data.alerts || [];
    
    if (alerts.length > 0) {
      return alerts.map(alert => ({
        sender: alert.sender_name || 'National Weather Service',
        event: alert.event || 'Weather Alert',
        start: new Date(alert.start * 1000),
        end: new Date(alert.end * 1000),
        description: alert.description || '',
        tags: alert.tags || []
      }));
    }
    
    return [];
  } catch (error) {
    // One Call API 3.0 might not be available in this package
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Try free NWS API as fallback (US locations only)
      return await fetchNWSAlertsFallback(lat, lon);
    }
    
    // Try One Call API 2.5 as fallback (deprecated)
    try {
      const response = await axios.get('https://api.openweathermap.org/data/2.5/onecall', {
        params: {
          lat: lat,
          lon: lon,
          appid: OPENWEATHER_API_KEY,
          units: 'metric',
          exclude: 'minutely,daily'
        },
        timeout: 10000
      });
      
      const alerts = response.data.alerts || [];
      
      if (alerts.length > 0) {
        return alerts.map(alert => ({
          sender: alert.sender_name || 'National Weather Service',
          event: alert.event || 'Weather Alert',
          start: new Date(alert.start * 1000),
          end: new Date(alert.end * 1000),
          description: alert.description || '',
          tags: alert.tags || []
        }));
      }
    } catch (fallbackError) {
      // Try NWS API as final fallback
      return await fetchNWSAlertsFallback(lat, lon);
    }
    
    return [];
  }
}

/**
 * Fallback: Fetch alerts from free National Weather Service API (US only)
 */
async function fetchNWSAlertsFallback(lat, lon) {
  try {
    // NWS API only works for US locations (rough check: lat 24-50, lon -125 to -66)
    if (lat < 24 || lat > 50 || lon < -125 || lon > -66) {
      return []; // Not a US location
    }
    
    // Get NWS grid point for the location
    const pointResponse = await axios.get(`https://api.weather.gov/points/${lat},${lon}`, {
      headers: {
        'User-Agent': 'EcoSense/1.0 (Weather Monitoring System)'
      },
      timeout: 10000
    });
    
    const forecastZone = pointResponse.data.properties.forecastZone;
    
    // Fetch active alerts for the zone
    const alertsResponse = await axios.get(`https://api.weather.gov/alerts/active?zone=${forecastZone.split('/').pop()}`, {
      headers: {
        'User-Agent': 'EcoSense/1.0 (Weather Monitoring System)'
      },
      timeout: 10000
    });
    
    const alerts = alertsResponse.data.features || [];
    
    return alerts.map(alert => {
      const props = alert.properties;
      // Validate dates before creating Date objects to avoid Invalid Date
      const startDate = props.effective ? new Date(props.effective) : new Date();
      const endDate = props.expires ? new Date(props.expires) : null;
      
      // Validate the dates are valid
      const validStart = !isNaN(startDate.getTime()) ? startDate : new Date();
      const validEnd = endDate && !isNaN(endDate.getTime()) ? endDate : null;
      
      return {
        sender: props.senderName || 'National Weather Service',
        event: props.event || 'Weather Alert',
        start: validStart,
        end: validEnd || new Date(Date.now() + 24 * 60 * 60 * 1000), // Default to 24 hours from now if invalid
        description: props.description || props.headline || '',
        tags: props.tags || []
      };
    });
  } catch (error) {
    // NWS API failed or location not in US - silently return empty
    return [];
  }
}

/**
 * Fetch national weather alerts for a city
 */
export async function fetchNationalWeatherAlertsForCity(city) {
  try {
    const coords = await getCityCoordinates(city);
    return await fetchNationalWeatherAlerts(coords.lat, coords.lon);
  } catch (error) {
    console.warn(`Error fetching alerts for ${city}:`, error.message);
    return [];
  }
}

/**
 * Fetch hourly forecast (48 hours)
 */
async function fetchHourlyForecast(lat, lon) {
  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        lat: lat,
        lon: lon,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        cnt: 40 // Get 40 forecasts (5 days, 8 per day)
      }
    });
    
    return response.data.list.map(item => ({
      timestamp: new Date(item.dt * 1000),
      temperature: item.main.temp,
      feelsLike: item.main.feels_like,
      humidity: item.main.humidity,
      pressure: item.main.pressure,
      condition: item.weather[0].main,
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      windSpeed: item.wind?.speed || 0,
      windDirection: item.wind?.deg || 0,
      cloudiness: item.clouds?.all || 0,
      visibility: item.visibility ? item.visibility / 1000 : null,
      rainfall: item.rain?.['3h'] || 0,
      snow: item.snow?.['3h'] || 0
    }));
  } catch (error) {
    console.warn('Error fetching hourly forecast:', error.message);
    return [];
  }
}

/**
 * Fetch AQI data - Try OpenWeather Air Pollution API first, fallback to AQICN
 */
async function fetchAQIData(city, lat, lon) {
  // Try OpenWeather Air Pollution API first (more accurate)
  if (lat && lon) {
    try {
      const pollutionData = await fetchAirPollutionData(lat, lon);
      if (pollutionData) {
        return {
          aqi: pollutionData.aqi,
          aqiStatus: getAQIStatus(pollutionData.aqi),
          aqiLevel: pollutionData.aqiLevel,
          components: pollutionData.components,
          source: 'openweather'
        };
      }
    } catch (error) {
      console.warn('OpenWeather Air Pollution API failed, trying AQICN fallback');
    }
  }
  
  // Fallback to AQICN API
  try {
    const response = await axios.get(`https://api.waqi.info/feed/${city}/`, {
      params: {
        token: AQICN_API_KEY
      }
    });
    
    if (response.data.status === 'ok' && response.data.data) {
      return {
        aqi: response.data.data.aqi || 0,
        aqiStatus: getAQIStatus(response.data.data.aqi || 0),
        source: 'aqicn'
      };
    }
  } catch (error) {
    console.warn('AQICN API also failed');
  }
  
  // Final fallback: Generate a moderate AQI
  console.warn('All AQI APIs failed, using fallback');
  return {
    aqi: 100,
    aqiStatus: 'moderate',
    source: 'fallback'
  };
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
 * Returns data even if database storage fails (so frontend can still display live data)
 */
export async function fetchAndStoreEnvironmentalData(city) {
  let environmentalData = null;
  
  try {
    // Fetch current weather data first (needed for coordinates)
    const weatherData = await fetchWeatherData(city);
    
    // Fetch AQI and forecast data in parallel (using coordinates from weather)
    const [aqiData, hourlyForecast] = await Promise.all([
      fetchAQIData(city, weatherData.latitude, weatherData.longitude),
      fetchHourlyForecast(weatherData.latitude, weatherData.longitude)
    ]);
    
    // Validate required data
    if (!weatherData || typeof weatherData.temperature !== 'number' || typeof weatherData.humidity !== 'number') {
      throw new Error('Invalid weather data received from API');
    }
    
    if (!aqiData || typeof aqiData.aqi !== 'number') {
      throw new Error('Invalid AQI data received from API');
    }
    
    // Merge all data
    environmentalData = {
      city: city || weatherData.city || 'Unknown',
      temperature: weatherData.temperature,
      feelsLike: weatherData.feelsLike ?? null,
      humidity: weatherData.humidity,
      pressure: weatherData.pressure ?? null,
      aqi: aqiData.aqi,
      rainfall: weatherData.rainfall ?? 0,
      snow: weatherData.snow ?? 0,
      condition: weatherData.condition || 'Unknown',
      description: weatherData.description || null,
      windSpeed: weatherData.windSpeed ?? null,
      windDirection: weatherData.windDirection ?? null,
      visibility: weatherData.visibility ?? null,
      cloudiness: weatherData.cloudiness ?? null,
      timestamp: new Date(),
      isStale: false,
      // Additional data (not stored in DB but returned to frontend)
      _extended: {
        tempMin: weatherData.tempMin,
        tempMax: weatherData.tempMax,
        seaLevel: weatherData.seaLevel,
        groundLevel: weatherData.groundLevel,
        windGust: weatherData.windGust,
        sunrise: weatherData.sunrise,
        sunset: weatherData.sunset,
        country: weatherData.country,
        icon: weatherData.icon,
        aqiComponents: aqiData.components,
        aqiLevel: aqiData.aqiLevel,
        hourlyForecast: hourlyForecast.slice(0, 24) // Next 24 hours
      }
    };
    
    // Try to store in database (but don't fail if this doesn't work)
    try {
      const storedData = await prisma.environmentalData.create({
        data: {
          city: environmentalData.city,
          temperature: environmentalData.temperature,
          feelsLike: environmentalData.feelsLike ?? null,
          humidity: environmentalData.humidity,
          pressure: environmentalData.pressure ?? null,
          aqi: environmentalData.aqi,
          rainfall: environmentalData.rainfall ?? null,
          snow: environmentalData.snow ?? null,
          condition: environmentalData.condition,
          description: environmentalData.description ?? null,
          windSpeed: environmentalData.windSpeed ?? null,
          windDirection: environmentalData.windDirection ?? null,
          visibility: environmentalData.visibility ?? null,
          cloudiness: environmentalData.cloudiness ?? null,
          icon: environmentalData._extended?.icon ?? null,
          timestamp: environmentalData.timestamp,
          isStale: environmentalData.isStale
        }
      });
      
      // Check for alerts and create them
      try {
        await checkAndCreateAlerts(storedData);
        
        // Also fetch and store national weather alerts
        try {
          const { storeNationalWeatherAlerts } = await import('./alertService.js');
          const nationalAlerts = await fetchNationalWeatherAlertsForCity(city);
          if (nationalAlerts.length > 0) {
            await storeNationalWeatherAlerts(city, nationalAlerts);
          }
        } catch (alertError) {
          // Don't fail if national alerts can't be fetched
          if (process.env.NODE_ENV !== 'production') {
            console.warn('Could not fetch national weather alerts:', alertError.message);
          }
        }
        
        // Also try to fetch PMD alerts for Pakistani cities
    if (isPakistaniCity(city)) {
          try {
            const { storePMDAlerts } = await import('./pmdAlertsService.js');
            await storePMDAlerts(); // This will store alerts for all Pakistani cities
          } catch (pmdError) {
            // Don't fail if PMD alerts can't be fetched
            if (process.env.NODE_ENV !== 'production') {
              console.warn('Could not fetch PMD alerts:', pmdError.message);
            }
          }
        }
      } catch (error) {
        console.error('Error checking alerts:', error);
        // Don't fail the whole operation if alert creation fails
      }
      
      // Return stored data with additional fields
      return {
        ...storedData,
        aqiStatus: aqiData.aqiStatus,
        aqiColor: getAQIColor(aqiData.aqi),
        description: weatherData.description,
        feelsLike: weatherData.feelsLike,
        pressure: weatherData.pressure,
        windSpeed: weatherData.windSpeed,
        windDirection: weatherData.windDirection,
        visibility: weatherData.visibility,
        cloudiness: weatherData.cloudiness,
        snow: weatherData.snow,
        ...environmentalData._extended
      };
    } catch (dbError) {
      // Database write failed, but we still have fresh API data
      console.warn('⚠️  Database storage failed, but returning fresh API data:', dbError.message);
      
      // Return the fresh data anyway (without database ID)
      return {
        ...environmentalData,
        id: 0, // Temporary ID since not stored
        aqiStatus: aqiData.aqiStatus,
        aqiColor: getAQIColor(aqiData.aqi),
        description: weatherData.description,
        feelsLike: weatherData.feelsLike,
        pressure: weatherData.pressure,
        windSpeed: weatherData.windSpeed,
        windDirection: weatherData.windDirection,
        visibility: weatherData.visibility,
        cloudiness: weatherData.cloudiness,
        snow: weatherData.snow,
        ...environmentalData._extended,
        _warning: 'Data not persisted to database'
      };
    }
  } catch (error) {
    // API fetch failed - this is a real error
    console.error('Error fetching environmental data from APIs:', error);
    throw error;
  }
}


