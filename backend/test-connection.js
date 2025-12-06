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
    console.log('1. Supabase project might be paused - go to dashboard and click "Restore"');
    console.log('2. Check if your password is correct');
    console.log('3. Try using connection pooler (port 6543) instead of direct (port 5432)');
    console.log('4. Check Supabase project settings → Database → Connection pooling');
    console.log('\n📝 Connection string format:');
    console.log('   Direct: postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres');
    console.log('   Pooler: postgresql://postgres.xxx:PASSWORD@aws-0-xxx.pooler.supabase.com:6543/postgres');
    process.exit(1);
  }
}

testConnection();

