import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function verifyTable() {
  try {
    console.log('🔍 Verifying database table...');
    
    // Check if table exists by trying to count records
    const count = await prisma.$queryRaw`
      SELECT COUNT(*) as count FROM "EnvironmentalData"
    `;
    
    console.log('✅ Table "EnvironmentalData" exists!');
    console.log(`   Current records: ${count[0]?.count || 0}`);
    
    // Check table structure
    const columns = await prisma.$queryRaw`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'EnvironmentalData'
      ORDER BY ordinal_position
    `;
    
    console.log('\n📊 Table structure:');
    columns.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type}`);
    });
    
    console.log('\n✅ Database is ready to use!');
    console.log('You can now start the server with: npm run dev');
    
    await prisma.$disconnect();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('does not exist')) {
      console.log('\n💡 The table might not exist. Make sure you ran the SQL in Supabase SQL Editor.');
    }
    process.exit(1);
  }
}

verifyTable();

