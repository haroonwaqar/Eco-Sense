# Eco Sense Backend

Express.js API server for environmental monitoring data.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and configure
3. Run Prisma migrations: `npm run prisma:migrate`
4. Start server: `npm run dev` (development) or `npm start` (production)

## API Routes

- `GET /health` - Health check
- `GET /api/environment?city=Lahore` - Get current environmental data
- `GET /api/environment/history?city=Lahore&range=7d` - Get historical data

## Scheduled Tasks

Data is automatically collected every 10 minutes via cron job for cities specified in `CITIES` environment variable.

