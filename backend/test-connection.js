import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function testConnection() {
  try {
    console.log('🔍 Testing database connection...');
    console.log('   Host:', process.env.DATABASE_URL?.match(/@([^:]+)/)?.[1] || 'unknown');
    
    await prisma.$connect();
    console.log('✅ Connection successful!');
    
    // Try a simple query
    const result = await prisma.$queryRaw`SELECT version()`;
    console.log('✅ Database query successful!');
    console.log('   PostgreSQL version:', result[0]?.version?.substring(0, 50) || 'unknown');
    
    await prisma.$disconnect();
    console.log('\n✅ Database is ready for migrations!');
    
  } catch (error) {
    console.error('\n❌ Connection failed:', error.message);
    console.log('\n💡 Common issues:');
    console.log('1. Neon database might be paused (serverless auto-pause) - first connection will resume it');
    console.log('2. Check if your password is correct');
    console.log('3. For Neon: Use pooled connection string (has -pooler in hostname) for production');
    console.log('4. Check Neon dashboard → Connection Details for correct connection string');
    console.log('\n📝 Connection string format (Neon):');
    console.log('   Direct: postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx-xxx.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require');
    console.log('   Pooled: postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require');
    process.exit(1);
  }
}

testConnection();

