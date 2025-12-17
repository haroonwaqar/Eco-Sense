import dotenv from 'dotenv';
import { populateHistoricalDataForCities } from './services/historicalDataService.js';
import prisma from './lib/prisma.js';

dotenv.config();

/**
 * Shared runner to populate historical data.
 * Options:
 *  - daysBack: number of days to fetch
 *  - cities: array of city names
 *  - label: text for the header
 *  - showDuration: include execution time in output
 *  - showRange: include oldest/newest record dates
 */
export async function runHistoricalPopulate({
  daysBack,
  cities = process.env.CITIES?.split(',') || ['Lahore', 'Karachi', 'Islamabad'],
  label = 'Historical Data Population',
  showDuration = false,
  showRange = false
}) {
  const effectiveDaysBack = daysBack || parseInt(process.argv[2]) || 365;
  const startTime = showDuration ? Date.now() : null;

  console.log(`🌱 Eco Sense - ${label}`);
  console.log('==========================================\n');
  console.log(`📅 Fetching last ${effectiveDaysBack} days (${Math.round(effectiveDaysBack / 30)} months) of historical data`);
  console.log(`🌍 Cities: ${cities.join(', ')}\n`);
  console.log('📡 Using Open-Meteo API (FREE, no API key required)\n');
  
  if (effectiveDaysBack > 180) {
    console.log('⏳ This may take a while for large date ranges...\n');
  }
  
  try {
    const results = await populateHistoricalDataForCities(cities, effectiveDaysBack);
    
    const endTime = showDuration ? Date.now() : null;
    const durationSeconds = showDuration && startTime ? Math.round((endTime - startTime) / 1000) : null;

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
    if (durationSeconds !== null) {
      console.log(`⏱️  Time taken: ${durationSeconds} seconds`);
    }
    
    if (showRange) {
      const [oldestRecord, newestRecord] = await Promise.all([
        prisma.environmentalData.findFirst({
          orderBy: { timestamp: 'asc' },
          select: { timestamp: true, city: true }
        }),
        prisma.environmentalData.findFirst({
          orderBy: { timestamp: 'desc' },
          select: { timestamp: true, city: true }
        })
      ]);

      if (oldestRecord && newestRecord) {
        console.log('\n📅 Data Range:');
        console.log(`   Oldest: ${oldestRecord.timestamp.toLocaleDateString()} (${oldestRecord.city})`);
        console.log(`   Newest: ${newestRecord.timestamp.toLocaleDateString()} (${newestRecord.city})`);
      }
    }

    console.log('\n💡 You can now view historical data in the History page!');
    console.log('   http://localhost:3000/history\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// If executed directly, run with CLI args
if (process.argv[1] && process.argv[1].includes('populate-historical.js')) {
  runHistoricalPopulate({ daysBack: parseInt(process.argv[2]) || 365 })
    .catch(() => process.exit(1));
}

