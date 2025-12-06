import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function setupDatabase() {
  try {
    console.log('🔍 Checking database connection...');
    
    // Test connection
    await prisma.$connect();
    console.log('✅ Database connection successful!');
    
    // Test query to verify schema
    const count = await prisma.environmentalData.count();
    console.log(`✅ Database schema is ready! (${count} records found)`);
    
    console.log('\n📊 Database setup complete!');
    console.log('You can now start the server with: npm run dev');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Make sure PostgreSQL is running');
    console.log('2. Check your DATABASE_URL in .env file');
    console.log('3. Ensure the database exists');
    console.log('4. Run: npm run prisma:migrate');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

setupDatabase();

