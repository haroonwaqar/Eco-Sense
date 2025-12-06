import { PrismaClient } from '@prisma/client';
import { fetchAndStoreEnvironmentalData } from './services/environmentService.js';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

/**
 * Script to collect sample historical data
 * This will fetch data for multiple cities and store them in the database
 */
async function collectSampleData() {
  const cities = process.env.CITIES?.split(',') || ['Lahore', 'Karachi', 'Islamabad'];
  
  console.log('📊 Collecting sample historical data...');
  console.log(`   Cities: ${cities.join(', ')}\n`);

  try {
    for (const city of cities) {
      console.log(`🌍 Fetching data for ${city}...`);
      try {
        const data = await fetchAndStoreEnvironmentalData(city.trim());
        console.log(`   ✅ ${city}: ${data.temperature}°C, AQI: ${data.aqi}, Humidity: ${data.humidity}%`);
      } catch (error) {
        console.error(`   ❌ Failed to fetch data for ${city}:`, error.message);
      }
      // Small delay between requests to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('\n✅ Sample data collection complete!');
    console.log('\n💡 Tips:');
    console.log('   - Data is automatically collected every 10 minutes');
    console.log('   - Visit the dashboard to manually collect data');
    console.log('   - Run this script multiple times to build up historical data');
    console.log('   - Check Analytics page to view historical trends');
    
  } catch (error) {
    console.error('❌ Error collecting data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

collectSampleData();

