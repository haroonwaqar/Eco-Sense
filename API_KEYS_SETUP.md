# 🔑 API Keys Setup Guide

## Overview

EcoSense fetches **live environmental data** from external APIs. You need API keys to get real-time data.

## Required API Keys

### 1. OpenWeather API Key (REQUIRED) ⚠️

**What it provides:**
- Temperature
- Humidity
- Rainfall
- Weather conditions (sunny, cloudy, rain, etc.)

**How to get it:**
1. Go to [openweathermap.org](https://openweathermap.org/api)
2. Sign up for a free account
3. Go to "API keys" section
4. Copy your API key
5. Add to `.env` file:
   ```env
   OPENWEATHER_API_KEY=your_actual_api_key_here
   ```

**Free tier limits:**
- 60 calls/minute
- 1,000,000 calls/month
- Perfect for development and small projects

### 2. AQICN API Key (OPTIONAL) ✅

**What it provides:**
- Air Quality Index (AQI)
- Air pollution data

**How to get it:**
1. Go to [aqicn.org/api](http://aqicn.org/api/)
2. Sign up for free account
3. Get your token
4. Add to `.env` file:
   ```env
   AQICN_API_KEY=your_token_here
   ```

**Note:** AQICN has a demo token that works for limited cities. For production, get your own token.

## How Data Flow Works

```
External APIs (OpenWeather + AQICN)
         ↓
    Backend Server
    (Fetches every 10 minutes)
         ↓
    Neon Database (or other PostgreSQL database)
    (Stores data)
         ↓
    Frontend Dashboard
    (Displays to users)
```

## Data Collection Schedule

- **Automatic**: Every 10 minutes (via cron job)
- **Manual**: Can trigger via API endpoint
- **Cities**: Configured in `CITIES` environment variable

## Setting Up API Keys

### Local Development

1. **Get your API keys** (see above)

2. **Update `.env` file** in `backend/` directory:
   ```env
   OPENWEATHER_API_KEY=your_openweather_key_here
   AQICN_API_KEY=demo
   CITIES=Lahore,Karachi,Islamabad
   ```

3. **Restart your backend:**
   ```powershell
   cd backend
   npm run dev
   ```

### Railway Deployment

1. **Add environment variables** in Railway Dashboard:
   - Go to your service → Variables
   - Add:
     ```
     OPENWEATHER_API_KEY=your_key_here
     AQICN_API_KEY=demo
     CITIES=Lahore,Karachi,Islamabad
     ```

2. **Redeploy** (Railway will pick up new variables)

## Testing API Keys

### Test OpenWeather API:
```bash
curl "http://api.openweathermap.org/data/2.5/weather?q=Lahore&appid=YOUR_KEY&units=metric"
```

### Test AQICN API:
```bash
curl "https://api.waqi.info/feed/Lahore/?token=YOUR_TOKEN"
```

## Troubleshooting

### "Weather data fetching will fail"
- **Cause**: `OPENWEATHER_API_KEY` not set or invalid
- **Fix**: Get a valid API key from OpenWeather and add to `.env`

### "AQI API returned no data"
- **Cause**: AQICN API might not have data for that city, or demo token expired
- **Fix**: Get your own AQICN token, or the system will use fallback values

### No data showing on dashboard
- **Check**: Is the backend running?
- **Check**: Are API keys set correctly?
- **Check**: Are the cities in `CITIES` variable valid?
- **Check**: Backend logs for API errors

## Cost

- **OpenWeather**: Free tier is sufficient for most projects
- **AQICN**: Free tier available
- **Total cost**: $0 for development/small projects

## Security

⚠️ **Never commit API keys to Git!**
- Always use `.env` files (already in `.gitignore`)
- Use environment variables in production (Railway, Vercel, etc.)
- Rotate keys if accidentally exposed
