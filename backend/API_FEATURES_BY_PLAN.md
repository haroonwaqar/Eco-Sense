# OpenWeather API Features by Plan

## Current Implementation Status

### ✅ Available in Student/Free Package:
- **Current Weather API** (`/data/2.5/weather`) - ✅ Working
- **Air Pollution API** (`/data/2.5/air_pollution`) - ✅ Working  
- **5 Day/3 Hour Forecast** (`/data/2.5/forecast`) - ✅ Working
- **Geocoding API** (`/geo/1.0/direct`) - ✅ Working

### ⚠️ May Vary by Package:
- **One Call API 3.0** (`/data/3.0/onecall`) - ⚠️ Depends on your plan
  - **Student Plan**: Typically includes 1,000 calls/day with alerts
  - **Free Plan**: Usually NOT included
  - Includes: National Weather Alerts
  - Includes: Historical Weather Data (timemachine)
  - Includes: Extended forecasts

## National Weather Alerts

**Status**: Depends on your OpenWeather subscription plan.

**Student Plan**: Usually includes One Call API 3.0 with alerts (1,000 calls/day)
**Free Plan**: Typically does NOT include One Call API 3.0

**Current Implementation**:
1. **Primary**: Tries OpenWeather One Call API 3.0
2. **Fallback 1**: Tries OpenWeather One Call API 2.5 (deprecated)
3. **Fallback 2**: Uses free NWS API for US locations (if OpenWeather unavailable)

**Behavior**:
- Attempts to fetch from OpenWeather first
- If unavailable, tries free NWS API (US locations only)
- Gracefully returns empty array if neither works
- No errors shown to user
- System-generated alerts (AQI, temperature, etc.) always work

## Free NWS API Fallback

For US locations, the system automatically falls back to the free National Weather Service API:
- **Endpoint**: `https://api.weather.gov/alerts`
- **Coverage**: United States only
- **Cost**: Free
- **Limitation**: Only works for US coordinates (lat 24-50, lon -125 to -66)

## What Works with Your Current API Key

Based on your Developer plan API key, you have access to:
- ✅ Current weather data
- ✅ Air pollution data
- ✅ Forecasts (5 day/3 hour)
- ✅ Historical data (if included in your plan)
- ⚠️ National Weather Alerts (depends on One Call API 3.0 access)

**If alerts don't work**:
- Check if your plan includes One Call API 3.0
- For US locations, the system will automatically use free NWS API
- System-generated alerts (AQI, temp, humidity, rainfall) always work

The system is designed to work gracefully - if alerts aren't available, it simply won't show them, but all other features continue to work.
