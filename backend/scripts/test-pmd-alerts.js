import { fetchPMDAlerts, storePMDAlerts } from '../services/pmdAlertsService.js';

console.log('🔍 Testing PMD Alerts Fetching...\n');

try {
  console.log('📡 Fetching alerts from PMD website...');
  const alerts = await fetchPMDAlerts();
  
  console.log(`\n✅ Found ${alerts.length} alerts\n`);
  
  if (alerts.length > 0) {
    console.log('📋 Alert Details:');
    console.log('='.repeat(60));
    
    alerts.forEach((alert, index) => {
      console.log(`\n${index + 1}. ${alert.event}`);
      console.log(`   Sender: ${alert.sender}`);
      console.log(`   Severity: ${alert.severity}`);
      console.log(`   Cities: ${alert.cities.join(', ')}`);
      console.log(`   Description: ${alert.description.substring(0, 150)}...`);
      if (alert.date) console.log(`   Date: ${alert.date}`);
      if (alert.time) console.log(`   Time: ${alert.time}`);
    });
    
    console.log('\n' + '='.repeat(60));
    console.log('\n💾 Testing database storage...');
    
    const stored = await storePMDAlerts();
    console.log(`✅ Stored ${stored.length} alerts in database`);
    
    if (stored.length > 0) {
      console.log('\n📊 Stored Alerts Summary:');
      stored.forEach((alert, index) => {
        console.log(`   ${index + 1}. ${alert.city}: ${alert.event} (${alert.severity})`);
      });
    }
  } else {
    console.log('⚠️  No alerts found. This could mean:');
    console.log('   - No active alerts on PMD website');
    console.log('   - HTML structure changed (needs parsing update)');
    console.log('   - Website is temporarily unavailable');
  }
  
} catch (error) {
  console.error('❌ Error:', error.message);
  console.error('\n💡 Troubleshooting:');
  console.error('   1. Check internet connection');
  console.error('   2. Verify PMD website is accessible');
  console.error('   3. Check if HTML structure has changed');
  console.error('   4. Ensure cheerio is installed: npm install cheerio');
  process.exit(1);
}
