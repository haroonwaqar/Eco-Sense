import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const AQICN_API_KEY = process.env.AQICN_API_KEY || '9f1103726093bd307fee7132a2fc6bd3871ee23b';

console.log('🔍 Testing API Keys...\n');

// Test OpenWeather API
if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === 'your_openweather_api_key_here' || OPENWEATHER_API_KEY === 'your_key_here') {
  console.log('❌ OPENWEATHER_API_KEY is not set or using placeholder');
  console.log('   Get your API key from: https://openweathermap.org/api');
  console.log('   Add to .env: OPENWEATHER_API_KEY=your_key_here\n');
} else {
  console.log('✅ OPENWEATHER_API_KEY is set');
  console.log('   Testing connection to OpenWeather API...');
  
  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        q: 'Lahore',
        appid: OPENWEATHER_API_KEY,
        units: 'metric'
      },
      timeout: 10000
    });
    
    console.log('   ✅ OpenWeather API is working!');
    console.log(`   📊 Lahore: ${response.data.main.temp}°C, ${response.data.main.humidity}% humidity\n`);
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('   ❌ Invalid API key - check your OPENWEATHER_API_KEY');
    } else if (error.response?.status === 429) {
      console.log('   ❌ API rate limit exceeded');
    } else {
      console.log('   ❌ API Error:', error.response?.data?.message || error.message);
    }
    console.log('');
  }
}

// Test AQICN API
console.log('✅ AQICN_API_KEY:', AQICN_API_KEY ? 'API key set' : 'No API key');
console.log('   Testing AQICN API...');

try {
  const response = await axios.get(`https://api.waqi.info/feed/Lahore/`, {
    params: { token: AQICN_API_KEY },
    timeout: 10000
  });
  
  if (response.data.status === 'ok') {
    console.log('   ✅ AQICN API is working!');
    console.log(`   📊 Lahore AQI: ${response.data.data.aqi || 'N/A'}\n`);
  } else {
    console.log('   ⚠️  AQICN API returned no data (will use fallback)\n');
  }
} catch (error) {
  console.log('   ⚠️  AQICN API error (will use fallback):', error.message);
  console.log('');
}

console.log('💡 If APIs are working, live data should appear on the dashboard.');
console.log('   If not, check backend logs for errors.');
