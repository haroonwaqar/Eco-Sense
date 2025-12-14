import dotenv from 'dotenv';
import { populateHistoricalDataForCities } from './services/historicalDataService.js';
import prisma from './lib/prisma.js';

dotenv.config();

/**
 * Script to populate database with 1 year of historical environmental data
 * Uses Open-Meteo API (FREE, no API key required)
 */
async function main() {
  const cities = process.env.CITIES?.split(',') || ['Lahore', 'Karachi', 'Islamabad'];
  const daysBack = 365; // 1 year
  
  console.log('🌱 Eco Sense - 1 Year Historical Data Population');
  console.log('==================================================\n');
  console.log(`📅 Fetching 1 year (365 days) of historical data`);
  console.log(`🌍 Cities: ${cities.join(', ')}\n`);
  console.log('📡 Using Open-Meteo API (FREE, no API key required)');
  console.log('⏳ This will take several minutes...\n');
  
  const startTime = Date.now();
  
  try {
    const results = await populateHistoricalDataForCities(cities, daysBack);
    
    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 1000);
    
    console.log('\n📊 Summary:');
    console.log('==================================================');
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
    console.log(`⏱️  Time taken: ${duration} seconds`);
    console.log('\n💡 You can now view historical data in the History page!');
    console.log('   http://localhost:3000/history\n');
    
    // Show data range
    const oldestRecord = await prisma.environmentalData.findFirst({
      orderBy: { timestamp: 'asc' },
      select: { timestamp: true, city: true }
    });
    
    const newestRecord = await prisma.environmentalData.findFirst({
      orderBy: { timestamp: 'desc' },
      select: { timestamp: true, city: true }
    });
    
    if (oldestRecord && newestRecord) {
      console.log('📅 Data Range:');
      console.log(`   Oldest: ${oldestRecord.timestamp.toLocaleDateString()} (${oldestRecord.city})`);
      console.log(`   Newest: ${newestRecord.timestamp.toLocaleDateString()} (${newestRecord.city})`);
      console.log('');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

