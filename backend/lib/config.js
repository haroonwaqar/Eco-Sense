/**
 * Application configuration constants
 * Centralized configuration for easy maintenance and testing
 */

export const CONFIG = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '5000', 10),
  CHATBOT_PORT: parseInt(process.env.CHATBOT_PORT || '8001', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',

  // API Keys
  OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY,
  AQICN_API_KEY: process.env.AQICN_API_KEY || '9f1103726093bd307fee7132a2fc6bd3871ee23b',

  // Rate Limiting
  CHAT_RATE_LIMIT: parseInt(process.env.CHAT_RATE_LIMIT || '20', 10), // requests per minute
  RATE_LIMIT_WINDOW_MS: 60_000, // 1 minute in milliseconds

  // Data Freshness
  STALE_DATA_THRESHOLD_MINUTES: 30,
  
  // Retry Configuration
  MAX_RETRIES: 3,
  RETRY_DELAY_MS: 2000,
  
  // Timeouts (in milliseconds)
  API_TIMEOUT: 10000, // 10 seconds
  LONG_API_TIMEOUT: 120000, // 120 seconds for AI responses (first request downloads model)
  
  // Cron Schedules
  DATA_COLLECTION_CRON: '*/10 * * * *', // Every 10 minutes
  STALE_CHECK_CRON: '*/5 * * * *', // Every 5 minutes
  PMD_ALERTS_CRON: '*/30 * * * *', // Every 30 minutes

  // API Endpoints
  OPENWEATHER: {
    BASE_URL: 'https://api.openweathermap.org',
    GEOCODING_URL: 'https://api.openweathermap.org/geo/1.0/direct',
    WEATHER_URL: 'https://api.openweathermap.org/data/2.5/weather',
    FORECAST_URL: 'https://api.openweathermap.org/data/2.5/forecast',
    AIR_POLLUTION_URL: 'http://api.openweathermap.org/data/2.5/air_pollution',
    ONE_CALL_API_V3_URL: 'https://api.openweathermap.org/data/3.0/onecall',
    ONE_CALL_API_V2_URL: 'https://api.openweathermap.org/data/2.5/onecall',
    HISTORICAL_URL: 'https://api.openweathermap.org/data/3.0/onecall/timemachine',
  },
  AQICN: {
    BASE_URL: 'https://api.waqi.info',
    FEED_URL: 'https://api.waqi.info/feed',
  },
  PMD: {
    ALERTS_URL: 'https://www.pmd.gov.pk/en/latest-weather-alerts.php',
  },
  NWS: {
    BASE_URL: 'https://api.weather.gov',
    POINTS_URL: 'https://api.weather.gov/points',
    ALERTS_URL: 'https://api.weather.gov/alerts/active',
  },

  // Alert Thresholds
  ALERT_THRESHOLDS: {
    aqi: {
      warning: 100,
      critical: 150,
      hazardous: 200,
    },
    temperature: {
      warning: { min: 5, max: 35 },
      critical: { min: 0, max: 40 },
      hazardous: { min: -10, max: 45 },
    },
    humidity: {
      warning: { min: 20, max: 80 },
      critical: { min: 10, max: 90 },
      hazardous: { min: 5, max: 95 },
    },
    rainfall: {
      warning: 10, // mm per hour
      critical: 25,
      hazardous: 50,
    },
  },

  // AQI Mapping
  // OpenWeather level 5 represents "Very Poor" which covers 201-500 on standard AQI scale
  // Using 400 as a representative value for level 5 to allow values above 300
  AQI_MAP: {
    1: 50,   // Good (0-50)
    2: 100,  // Fair (51-100)
    3: 150,  // Moderate (101-150)
    4: 200,  // Poor (151-200)
    5: 400,  // Very Poor (201-500) - using 400 to represent upper range
  },

  // Request Limits
  JSON_PAYLOAD_LIMIT: '1mb',
  
  // Cities
  DEFAULT_CITY: 'Lahore',
  DEFAULT_CITIES: process.env.CITIES?.split(',').map(c => c.trim()) || ['Lahore'],

  // CORS
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : ['http://localhost:3000', 'http://localhost:5173'],

  // Chat Configuration
  CHAT_API_TOKEN: process.env.CHAT_API_TOKEN,
};

/**
 * Validate required configuration
 */
export function validateConfig() {
  const warnings = [];
  
  if (!CONFIG.OPENWEATHER_API_KEY || CONFIG.OPENWEATHER_API_KEY === 'your_openweather_api_key_here') {
    warnings.push('⚠️  WARNING: OPENWEATHER_API_KEY is not set or is using placeholder value');
  }

  // Warn if using default CORS origins in production
  if (CONFIG.NODE_ENV === 'production' && !process.env.ALLOWED_ORIGINS) {
    warnings.push('⚠️  WARNING: ALLOWED_ORIGINS not set. Using default localhost origins which will block frontend requests!');
    warnings.push('💡 Set ALLOWED_ORIGINS environment variable with your frontend URL(s), e.g., ALLOWED_ORIGINS=https://your-frontend.vercel.app');
  }

  return warnings;
}

