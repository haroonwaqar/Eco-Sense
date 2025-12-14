import dotenv from 'dotenv';
import { populateHistoricalDataForCities } from './services/historicalDataService.js';
import prisma from './lib/prisma.js';

dotenv.config();

/**
 * Script to populate database with historical environmental data
 * Uses Open-Meteo API (FREE, no API key required)
 */
async function main() {
  const cities = process.env.CITIES?.split(',') || ['Lahore', 'Karachi', 'Islamabad'];
  const daysBack = parseInt(process.argv[2]) || 365; // Default: 365 days (1 year)
  
  console.log('🌱 Eco Sense - Historical Data Population');
  console.log('==========================================\n');
  console.log(`📅 Fetching last ${daysBack} days (${Math.round(daysBack / 30)} months) of historical data`);
  console.log(`🌍 Cities: ${cities.join(', ')}\n`);
  console.log('📡 Using Open-Meteo API (FREE, no API key required)\n');
  
  if (daysBack > 180) {
    console.log('⏳ This may take a while for large date ranges...\n');
  }
  
  try {
    const results = await populateHistoricalDataForCities(cities, daysBack);
    
    console.log('\n📊 Summary:');
    console.log('==========================================');
    let totalRecords = 0;
    results.forEach(result => {
      if (result.success) {
        console.log(`✅ ${result.city}: ${result.count} records stored`);
        totalRecords += result.count;
      } else {
        console.log(`❌ ${result.city}: Failed - ${result.error}`);
      }
    });
    
    console.log(`\n✅ Total: ${totalRecords} historical records stored`);
    console.log('\n💡 You can now view historical data in the History page!');
    console.log('   http://localhost:3000/history\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

