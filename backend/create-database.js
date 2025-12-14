import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { execSync } from 'child_process';

dotenv.config();

let DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL || DATABASE_URL.includes('YOUR_PASSWORD') || DATABASE_URL.includes('your_password')) {
  console.error('❌ Please update DATABASE_URL in .env file with your database connection string');
  console.log('\n💡 For Neon:');
  console.log('   DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require&channel_binding=require"');
  console.log('\n💡 For Local PostgreSQL:');
  console.log('   DATABASE_URL="postgresql://postgres:your_password@localhost:5432/ecosense?schema=public"');
  process.exit(1);
}

// Ensure URL starts with postgresql://
if (!DATABASE_URL.startsWith('postgresql://') && !DATABASE_URL.startsWith('postgres://')) {
  // If it looks like it's missing the protocol, try to fix it
  if (DATABASE_URL.includes('@db.') || DATABASE_URL.includes('@localhost')) {
    DATABASE_URL = 'postgresql://' + DATABASE_URL;
    console.log('⚠️  Added missing postgresql:// prefix to DATABASE_URL');
  } else {
    console.error('❌ DATABASE_URL must start with postgresql://');
    console.error('   Your URL starts with:', DATABASE_URL.substring(0, 50));
    process.exit(1);
  }
}

// Extract database name from URL - more flexible parsing
let username, password, hostname, port, dbName;

try {
  const url = new URL(DATABASE_URL);
  username = url.username;
  password = url.password;
  hostname = url.hostname;
  port = url.port || '5432';
  
  // Extract database name from pathname (remove leading slash)
  dbName = url.pathname.replace(/^\//, '').split('?')[0] || 'postgres';
  
  // Extract schema from search params if present
  const schema = url.searchParams.get('schema') || 'public';
} catch (error) {
  // Fallback to regex parsing for older format
  const dbMatch = DATABASE_URL.match(/postgresql:\/\/([^:]+):([^@]+)@([^\/]+)\/([^?]+)/);
  if (!dbMatch) {
    console.error('❌ Invalid DATABASE_URL format');
    console.error('   Expected format: postgresql://user:password@host:port/database?schema=public');
    console.error('   Your URL starts with:', DATABASE_URL.substring(0, 50) + '...');
    process.exit(1);
  }
  [, username, password, host, dbName] = dbMatch;
  [hostname, port] = host.split(':');
  port = port || '5432';
}

const isNeon = hostname.includes('neon.tech') || hostname.includes('neon.tech');
const isSupabase = hostname.includes('supabase.co');

console.log('🔍 Connecting to database...');
if (isNeon) {
  console.log('   🚀 Using Neon (serverless PostgreSQL)');
} else if (isSupabase) {
  console.log('   🚀 Using Supabase (cloud database)');
} else {
  console.log('   💻 Using local PostgreSQL');
}
console.log(`   Database: ${dbName}`);
console.log(`   Host: ${hostname}:${port || 5432}`);
console.log(`   User: ${username}\n`);

async function createDatabase() {
  try {
    // For Neon/Supabase, the database already exists, just need to run migrations
    if (isNeon) {
      console.log('✅ Neon database is ready');
      console.log('   (Neon creates the database automatically)\n');
    } else if (isSupabase) {
      console.log('✅ Supabase database is ready');
      console.log('   (Supabase creates the database automatically)\n');
    } else {
      // For local PostgreSQL, try to create database if it doesn't exist
      const postgresUrl = DATABASE_URL.replace(`/${dbName}`, '/postgres');
      const tempPrisma = new PrismaClient({
        datasources: {
          db: {
            url: postgresUrl
          }
        }
      });

      // Check if database exists
      const result = await tempPrisma.$queryRawUnsafe(
        `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`
      );

      if (Array.isArray(result) && result.length > 0) {
        console.log(`✅ Database '${dbName}' already exists`);
      } else {
        // Create database
        await tempPrisma.$executeRawUnsafe(`CREATE DATABASE "${dbName}"`);
        console.log(`✅ Database '${dbName}' created successfully!`);
      }

      await tempPrisma.$disconnect();
    }
    
    console.log('\n🔧 Running Prisma migrations...');
    execSync('npm run prisma:migrate', { stdio: 'inherit' });
    
    console.log('\n✅ Database setup complete!');
    console.log('You can now start the server with: npm run dev');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('\n💡 Troubleshooting:');
    if (isNeon) {
      console.log('1. Verify your Neon connection string is correct');
      console.log('2. Check your Neon project is active (may auto-pause if idle)');
      console.log('3. Ensure your password in DATABASE_URL matches your Neon database password');
      console.log('4. Get your connection string from: Neon Dashboard → Connection Details');
      console.log('5. Make sure connection string includes ?sslmode=require');
    } else if (isSupabase) {
      console.log('1. Verify your Supabase connection string is correct');
      console.log('2. Check your Supabase project is active');
      console.log('3. Ensure your password in DATABASE_URL matches your Supabase database password');
      console.log('4. Get your connection string from: Supabase Dashboard → Settings → Database');
    } else {
      console.log('1. Make sure PostgreSQL is running');
      console.log('2. Verify your password in DATABASE_URL is correct');
      console.log('3. Check that the user has permission to create databases');
      console.log('4. Try creating the database manually:');
      console.log(`   psql -U ${username} -c "CREATE DATABASE ${dbName};"`);
    }
    process.exit(1);
  }
}

createDatabase();

