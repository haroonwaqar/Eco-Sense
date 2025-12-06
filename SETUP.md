# 🚀 Quick Setup Guide

## Prerequisites
- Node.js 18+ installed
- PostgreSQL database running
- OpenWeather API key ([Get it here](https://openweathermap.org/api))

## Step-by-Step Setup

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
# Add your database URL and API keys:
# DATABASE_URL="postgresql://user:password@localhost:5432/ecosense"
# OPENWEATHER_API_KEY="your_key_here"
# PORT=5000
# CITIES=Lahore,Karachi,Islamabad

# Generate Prisma client
npm run prisma:generate

# Create database and run migrations
npm run prisma:migrate

# Start the server
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
# Add: NEXT_PUBLIC_API_URL=http://localhost:5000

# Start development server
npm run dev
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## First Run

1. The backend will automatically start collecting data every 10 minutes
2. Visit the dashboard to see real-time data
3. Check the History page for historical trends and analytics

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in backend/.env
- Verify database exists: `createdb ecosense`

### API Key Issues
- OpenWeather API key is required
- AQICN API key is optional (uses demo token if not provided)

### Port Conflicts
- Backend default: 5000 (change in .env)
- Frontend default: 3000 (change in package.json scripts)

## Next Steps

- Customize cities in backend/.env (CITIES variable)
- Adjust data collection interval in backend/server.js (cron schedule)
- Deploy to Vercel (frontend) and Render (backend)
