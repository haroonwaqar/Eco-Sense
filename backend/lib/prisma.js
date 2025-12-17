import { PrismaClient } from '@prisma/client';

// Singleton pattern for PrismaClient
// This ensures we only have one instance across the entire application
const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Reconnect on connection errors
async function handleDisconnect() {
  try {
    await prisma.$connect();
  } catch (e) {
    console.error('Failed to reconnect to database:', e);
    setTimeout(handleDisconnect, 5000);
  }
}

// Handle graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

export default prisma;

