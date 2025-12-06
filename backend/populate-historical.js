import dotenv from 'dotenv';
import { populateHistoricalDataForCities } from './services/historicalDataService.js';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();

/**
 * Script to populate database with historical environmental data
 * Uses Open-Meteo API (FREE, no API key required)
 */
async function main() {
  const cities = process.env.CITIES?.split(',') || ['Lahore', 'Karachi', 'Islamabad'];
  const daysBack = parseInt(process.argv[2]) || 30; // Default: 30 days
  
  console.log('🌱 Eco Sense - Historical Data Population');
  console.log('==========================================\n');
  console.log(`📅 Fetching last ${daysBack} days of historical data`);
  console.log(`🌍 Cities: ${cities.join(', ')}\n`);
  console.log('📡 Using Open-Meteo API (FREE, no API key required)\n');
  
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
    console.log('\n💡 You can now view historical data in the Analytics page!');
    console.log('   http://localhost:3000/analytics\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

