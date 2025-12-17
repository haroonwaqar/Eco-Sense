# EcoSense 🌱

> A comprehensive real-time environmental monitoring and analytics platform for tracking air quality, weather conditions, and environmental trends across multiple cities.

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

EcoSense is a full-stack environmental monitoring platform that provides real-time and historical insights into air quality (AQI), temperature, humidity, and rainfall data. Built with modern web technologies, it offers an intuitive interface for tracking environmental conditions across multiple cities with automatic alerting for hazardous conditions.

### Key Capabilities

- **Real-Time Monitoring**: Live environmental data with automatic refresh every 60 seconds
- **Multi-City Support**: Monitor and compare environmental conditions across 18+ cities worldwide
- **Intelligent Alerts**: Automated detection and notification system for hazardous environmental conditions
- **PMD Weather Alerts**: Integration with Pakistan Meteorological Department for official weather warnings
- **Historical Analytics**: Comprehensive data visualization with customizable time ranges (7 days to 1 year)
- **AI-Powered Chatbot**: Climate assistant with real-time weather data, climate information, and safety tips for Pakistan
- **Emergency Information**: Dedicated emergency page with critical alerts and safety information
- **User Feedback System**: Integrated feedback mechanism for continuous improvement
- **Reliability Features**: Built-in error handling, stale data detection, and system failure logging
- **Automated Data Collection**: Scheduled cron jobs fetch data every 10 minutes from multiple APIs

---

## ✨ Features

### 🏠 Real-Time Dashboard

- Live environmental metrics display (AQI, Temperature, Humidity, Rainfall)
- Color-coded status indicators (Safe, Moderate, Unhealthy, Hazardous)
- Auto-refresh functionality with manual refresh option
- Data status indicators (Live/Stale/Error)
- Responsive design for desktop and mobile devices

### 🚨 Alert & Notification System

- Automatic detection of hazardous environmental conditions
- Sticky alert banners with severity-based styling
- Alert acknowledgment and management
- Comprehensive alert history with timeline view
- **PMD Weather Alerts**: Integration with Pakistan Meteorological Department for official weather warnings
- Multiple alert sources: System-generated alerts and National Weather Service alerts
- Threshold-based alerting for:
  - Air Quality Index (AQI)
  - Temperature extremes
  - Humidity levels
  - Rainfall intensity
- Emergency alerts with detailed descriptions and time ranges

### 📊 Historical Data Analytics

- Interactive line charts for all environmental metrics
- Tabbed interface for easy navigation (AQI, Temperature, Humidity, Rainfall)
- Flexible time range selection (7 days, 30 days, 90 days, 6 months, 1 year)
- Dynamic date formatting based on selected range
- CSV export functionality for data analysis
- Hover tooltips with detailed information

### 🤖 AI-Powered Climate Chatbot

- **Real-time Weather Queries**: Ask about current weather conditions for any city in Pakistan
- **EcoSense Data Integration**: Access real-time environmental data from EcoSense database (temperature, AQI, humidity, alerts)
- **Historical Trends**: Query historical data and analytics (7 days to 1 year)
- **Climate Information**: Get detailed information about Pakistan's climate patterns, seasons, and zones
- **Safety Alerts & Tips**: Receive weather alerts, safety tips, and risk assessments
- **Climate Change Insights**: Learn about climate change impacts and solutions specific to Pakistan
- **Natural Language Processing**: Conversational AI powered by Hugging Face transformers
- **Intent Detection**: Smart routing to weather services, climate knowledge, or AI model
- **Safety Layer**: Built-in content filtering and response validation
- **On-Demand Execution**: Python chatbot called directly from Node.js backend (no separate server needed)

### 💬 User Feedback System

- Intuitive feedback form with emoji-based satisfaction rating
- Optional user identification (name, email)
- Feedback status tracking
- Database-backed feedback storage

### 🔧 Reliability & Risk Handling

- Automatic retry logic with exponential backoff
- Fallback API data handling
- Stale data detection and warnings
- Comprehensive error logging
- System failure tracking and reporting

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose | Version |
|------------|---------|---------|
| **Next.js** | React framework with SSR/SSG | 14.x |
| **TypeScript** | Type-safe JavaScript | Latest |
| **Tailwind CSS** | Utility-first CSS framework | Latest |
| **shadcn/ui** | High-quality component library | Latest |
| **Recharts** | Composable charting library | Latest |
| **Lucide React** | Icon library | Latest |

### Backend

| Technology | Purpose | Version |
|------------|---------|---------|
| **Node.js** | JavaScript runtime | 18+ |
| **Express.js** | Web application framework | Latest |
| **PostgreSQL** | Relational database | Latest |
| **Prisma ORM** | Next-generation ORM | Latest |
| **node-cron** | Task scheduler | Latest |
| **Axios** | HTTP client for API calls | Latest |
| **Cheerio** | HTML parsing for PMD alerts | Latest |

### Chatbot Backend

| Technology | Purpose | Version |
|------------|---------|---------|
| **Python** | Programming language | 3.8+ |
| **FastAPI** | Modern Python web framework | Latest |
| **Hugging Face Transformers** | AI/ML model library | Latest |
| **PyTorch** | Deep learning framework | Latest |
| **Pydantic** | Data validation | Latest |
| **Uvicorn** | ASGI server | Latest |

### External APIs

- **OpenWeather API**: Weather data (temperature, humidity, rainfall, conditions, air pollution)
- **AQICN API**: Air Quality Index data
- **Open-Meteo API**: Historical weather data (free alternative)
- **PMD (Pakistan Meteorological Department)**: Official weather alerts and warnings

---

## 🏗️ Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌──────────────┐
│                 │         │                  │         │              │
│   Frontend      │────────▶│   Backend API    │────────▶│  PostgreSQL  │
│   (Next.js)     │         │   (Express.js)   │         │   Database   │
│                 │         │                  │         │              │
└─────────────────┘         └──────────────────┘         └──────────────┘
         │                           │
         │                           │
         │                           ├──────────────┐
         │                           │              │
         │                           ▼              ▼
         │                  ┌──────────────────┐  ┌──────────────────┐
         │                  │                  │  │                  │
         │                  │  External APIs   │  │  Python Chatbot   │
         │                  │  (OpenWeather,   │  │  (On-Demand)     │
         │                  │   AQICN, PMD)    │  │  (Hugging Face)  │
         │                  │                  │  │                  │
         │                  └──────────────────┘  └──────────────────┘
         │
         ▼
┌─────────────────┐
│                 │
│  Scheduled Jobs │
│   (node-cron)   │
│                 │
│  • Data Fetch   │
│    (every 10m)  │
│  • Stale Check  │
│    (every 5m)   │
│  • PMD Alerts   │
│    (every 30m)  │
│                 │
└─────────────────┘
```

### Data Flow

1. **Data Collection**: Scheduled cron jobs fetch environmental data from external APIs every 10 minutes
2. **PMD Alerts**: Separate cron job fetches official weather alerts from Pakistan Meteorological Department every 30 minutes
3. **Data Storage**: Collected data is stored in PostgreSQL with Prisma ORM
4. **Alert Detection**: Automatic analysis triggers alerts for hazardous conditions (system alerts + PMD alerts)
5. **Stale Data Detection**: Background job checks and marks stale data every 5 minutes
6. **API Serving**: Express.js API serves data to the frontend
7. **Chatbot Integration**: Python chatbot is called on-demand via spawn process (no separate server)
8. **UI Rendering**: Next.js frontend displays data with real-time updates

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.0 or higher
- **Python** 3.8 or higher (for chatbot backend)
- **npm** or **yarn** package manager
- **pip** (Python package manager)
- **PostgreSQL** database (local or cloud-hosted like Neon)
- **OpenWeather API Key** ([Get one here](https://openweathermap.org/api)) - Required for chatbot weather features
- **AQICN API Token** (optional, API key provided)

### Installation

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd ECOSENSE
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Configure environment variables (see Configuration section)
# Edit .env file with your settings

# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Install Python chatbot dependencies
cd ../Chatbot/backend
pip install -r requirements.txt
cd ../../backend

# Start development server (this will also start the Python chatbot server)
npm run dev
```

**Note**: The chatbot is integrated directly into the backend. Python scripts are called on-demand when `/api/chat` is accessed - no separate server process is needed. The backend spawns Python processes as needed.

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Configure environment variables
# Set NEXT_PUBLIC_API_URL=http://localhost:5000

# Start development server
npm run dev
```

#### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health
- **Chatbot API**: http://localhost:5000/api/chat (Python called on-demand)

**Quick Start**: Simply run these two commands:
1. `cd backend && npm run dev` - Starts Express server (chatbot called on-demand)
2. `cd frontend && npm run dev` - Starts the Next.js frontend

**Windows Users**: You can also use the convenience scripts:
- `.\start-backend.ps1` - Starts the backend server
- `.\start-frontend.ps1` - Starts the frontend server

---

## 📡 API Documentation

### Base URL

```
Development: http://localhost:5000
Production: https://your-api-domain.com
```

### Endpoints

#### Health Check

```http
GET /health
```

Returns the health status of the API server.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:00:00Z"
}
```

#### Get Current Environmental Data

```http
GET /api/environment?city={cityName}
```

Fetches the latest environmental data for a specified city.

**Parameters:**
- `city` (query, required): City name (e.g., "Lahore", "New York", "Tokyo")

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "city": "Lahore",
    "temperature": 25.5,
    "humidity": 65.0,
    "aqi": 120,
    "rainfall": 0.0,
    "condition": "Clear",
    "timestamp": "2024-01-15T10:00:00Z",
    "isStale": false
  },
  "timestamp": "2024-01-15T10:00:00Z"
}
```

#### Get Historical Data

```http
GET /api/environment/history?city={cityName}&range={timeRange}
```

Retrieves historical environmental data with summary statistics.

**Parameters:**
- `city` (query, optional): City name (default: "Lahore")
- `range` (query, optional): Time range - "7d", "30d", "90d", "180d", "365d" (default: "7d")

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "city": "Lahore",
      "temperature": 25.5,
      "humidity": 65.0,
      "aqi": 120,
      "rainfall": 0.0,
      "timestamp": "2024-01-15T10:00:00Z"
    }
  ],
  "summary": {
    "averageAQI": 115,
    "averageTemperature": 24.3,
    "averageRainfall": 0.5,
    "totalReadings": 1008,
    "period": "7 days"
  }
}
```

#### Get Alerts

```http
GET /api/alerts?city={cityName}&hours={hours}
```

Retrieves environmental alerts for a specified city.

**Parameters:**
- `city` (query, optional): City name (default: "Lahore")
- `hours` (query, optional): Hours of history to retrieve (default: 24)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "city": "Lahore",
      "alertType": "aqi",
      "severity": "hazardous",
      "message": "High AQI Alert: Outdoor exposure not advised!",
      "value": 250,
      "threshold": 200,
      "timestamp": "2024-01-15T10:00:00Z",
      "acknowledged": false
    }
  ]
}
```

#### Acknowledge Alert

```http
POST /api/alerts/:id/acknowledge
```

Marks an alert as acknowledged.

**Parameters:**
- `id` (path, required): Alert ID

**Response:**
```json
{
  "success": true,
  "message": "Alert acknowledged successfully"
}
```

#### Submit Feedback

```http
POST /api/feedback
```

Submits user feedback.

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Great platform!",
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Feedback submitted successfully",
  "data": {
    "id": 1,
    "rating": 5,
    "comment": "Great platform!",
    "timestamp": "2024-01-15T10:00:00Z"
  }
}
```

#### Chat with Climate Assistant

```http
POST /api/chat
```

Sends a message to the AI-powered climate assistant.

**Request Body:**
```json
{
  "message": "What's the weather in Islamabad?"
}
```

**Response:**
```json
{
  "reply": "🌤️ Current Weather in Islamabad, Pakistan:\n\n🌡️ Temperature: 22.5°C (feels like 21.0°C)\n☁️ Conditions: Clear Sky\n💧 Humidity: 45%\n💨 Wind Speed: 8.5 km/h\n👁️ Visibility: 10.0 km"
}
```

**Supported Queries:**
- Weather queries: "What's the weather in [city]?"
- EcoSense data: "What's the current AQI in Lahore?" or "Show me alerts for Karachi"
- Historical data: "What was the temperature trend in Islamabad last week?"
- Climate information: "Tell me about Pakistan's climate"
- Safety tips: "What should I do during a heatwave?"
- Risk assessments: "Is there a flood risk in northern Pakistan?"
- Climate change: "How is climate change affecting Pakistan?"

**Rate Limiting**: 20 requests per minute per IP address

---

## 📁 Project Structure

```
ECOSENSE/
├── backend/                          # Node.js/Express Backend
│   ├── prisma/
│   │   ├── migrations/               # Database migration files
│   │   └── schema.prisma            # Prisma schema (EnvironmentalData, Alert, Feedback)
│   ├── routes/
│   │   ├── alerts.js                # Alert management routes (GET, POST acknowledge)
│   │   ├── environment.js           # Environmental data routes (current, history)
│   │   └── feedback.js              # Feedback routes (POST, GET)
│   ├── services/
│   │   ├── alertService.js          # Alert detection logic & threshold checking
│   │   ├── environmentService.js    # API integration & data fetching (OpenWeather, AQICN)
│   │   ├── historicalDataService.js # Historical data population & aggregation
│   │   ├── pmdAlertsService.js      # PMD weather alerts scraping & storage
│   │   └── reliabilityService.js    # Error handling, retry logic, stale data detection
│   ├── middleware/
│   │   ├── errorHandler.js          # Global error handling middleware
│   │   ├── rateLimiter.js           # Rate limiting middleware
│   │   └── responseFormatter.js     # Response formatting middleware
│   ├── lib/
│   │   ├── config.js                # Centralized configuration
│   │   ├── prisma.js                # Prisma client instance
│   │   ├── validation.js            # Input validation utilities
│   │   ├── errors.js                # Custom error classes
│   │   ├── cities.js                # City data and utilities
│   │   └── polyfills.js             # Polyfills for Node.js compatibility
│   ├── scripts/
│   │   └── test-pmd-alerts.js       # Test script for PMD alerts
│   ├── server.js                    # Express server setup & chatbot integration
│   ├── setup-database.js            # Database setup script
│   ├── create-database.js          # Database creation script
│   ├── collect-sample-data.js       # Sample data collection script
│   ├── populate-historical.js       # Historical data population script
│   ├── populate-1year.js            # 1-year data population script
│   ├── test-connection.js            # Database connection test
│   ├── test-api-keys.js             # API key validation test
│   ├── package.json
│   ├── Procfile                     # Railway deployment config
│   ├── railway.json                 # Railway configuration
│   └── .env.example
│
├── frontend/                          # Next.js/React Frontend
│   ├── app/                          # Next.js App Router
│   │   ├── alerts/
│   │   │   └── page.tsx             # Alerts page with timeline view
│   │   ├── chat/
│   │   │   └── page.tsx             # Chatbot interface page
│   │   ├── emergency/
│   │   │   └── page.tsx             # Emergency alerts & safety information
│   │   ├── feedback/
│   │   │   └── page.tsx             # Feedback form page
│   │   ├── history/
│   │   │   └── page.tsx             # Historical analytics with charts
│   │   ├── layout.tsx               # Root layout with navigation
│   │   ├── page.tsx                 # Dashboard (home page) with live stats
│   │   └── globals.css              # Global styles & Tailwind imports
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatMessage.tsx      # Chat message display component
│   │   │   ├── MessageInput.tsx     # Message input with send button
│   │   │   └── LoadingIndicator.tsx # Loading spinner for chat
│   │   ├── AlertBanner.tsx          # Alert notification banner component
│   │   ├── DataStatusChip.tsx       # Data status indicator (Live/Stale/Error)
│   │   ├── FeedbackForm.tsx         # Feedback form with rating & comments
│   │   ├── LiveStatCard.tsx         # Stat card for dashboard metrics
│   │   ├── CitySelector.tsx          # City selection dropdown
│   │   ├── TopNavigation.tsx        # Top navigation bar
│   │   └── ui/                       # shadcn/ui components
│   │       └── card.tsx             # Card component
│   ├── lib/
│   │   ├── api.ts                   # API client functions (axios wrappers)
│   │   ├── constants.ts             # Application constants
│   │   ├── environmentUtils.ts     # Environment data utilities
│   │   ├── hazardDetection.tsx     # Hazard detection logic
│   │   └── utils.ts                 # Utility functions (cn, etc.)
│   ├── package.json
│   ├── next.config.js               # Next.js configuration
│   ├── tailwind.config.js           # Tailwind CSS configuration
│   ├── tsconfig.json                 # TypeScript configuration
│   └── .env.example
│
├── Chatbot/                           # Python AI Chatbot Backend
│   └── backend/
│       ├── main.py                   # FastAPI server (optional standalone mode)
│       ├── chat_handler.py          # Main chat handler (called by Node.js)
│       ├── climate_assistant.py     # Core assistant logic & intent routing
│       ├── intent_analyzer.py       # Intent detection (weather, climate, general)
│       ├── context_builder.py       # Builds context from EcoSense database
│       ├── ai_response_generator.py # AI response generation with Hugging Face
│       ├── safety_layer.py          # Content filtering & safety checks
│       ├── model.py                  # AI model wrapper (Hugging Face transformers)
│       ├── weather_service.py       # Weather API integration
│       ├── ecosense_service.py      # EcoSense API client
│       ├── climate_knowledge.py     # Climate knowledge base for Pakistan
│       ├── web_search_service.py    # Web search integration (optional)
│       ├── requirements.txt         # Python dependencies
│       ├── start.sh                 # Startup script
│       └── .gitignore
│
├── README.md                          # This file - Project documentation
├── DEPLOYMENT_GUIDE.md                # Deployment guide (Railway + Vercel)
├── start-backend.ps1                  # Windows script to start backend
├── start-frontend.ps1                 # Windows script to start frontend
├── RAILWAY_URL.txt                    # Railway deployment URL (if deployed)
├── package-lock.json                  # Root package lock (if any)
└── .gitignore                         # Git ignore rules
```

---

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/ecosense?schema=public

# API Keys
OPENWEATHER_API_KEY=your_openweather_api_key_here
AQICN_API_KEY=9f1103726093bd307fee7132a2fc6bd3871ee23b

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration (for production)
ALLOWED_ORIGINS=http://localhost:3000,https://your-frontend.vercel.app

# Data Collection Configuration
CITIES=Lahore,Karachi,Islamabad,London,New York,Tokyo

# Chatbot Configuration
ENABLE_CHATBOT=true  # Set to false to disable chatbot
CHAT_API_TOKEN=optional_secret_token  # Optional: protect chatbot endpoint

# Rate Limiting
CHAT_RATE_LIMIT=20  # Requests per minute for chat endpoint
```

**Note**: The chatbot backend requires Python dependencies. Install them with:
```bash
cd Chatbot/backend
pip install -r requirements.txt
```

### Frontend Environment Variables

Create a `.env.local` file in the `frontend/` directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Supported Cities

The platform supports monitoring for the following cities (and more):

- Lahore, Karachi, Islamabad
- London, New York, Tokyo
- Paris, Delhi, Mumbai
- Dubai, Singapore, Sydney
- Melbourne, Beijing, Shanghai
- Los Angeles, Chicago, Toronto
- Bangalore

Add more cities by including them in the `CITIES` environment variable.

---

## 🚢 Deployment

### Frontend Deployment (Vercel - Recommended)

**Note**: Vercel only needs Node.js - NO Python required. The frontend is a Next.js/React app that makes API calls to the backend.

1. **Push to GitHub**: Ensure your code is in a GitHub repository

2. **Import to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your repository
   - Set root directory to `frontend/`

3. **Configure Environment Variables**:
   - Add `NEXT_PUBLIC_API_URL` pointing to your backend API (Railway URL)

4. **Deploy**: Vercel will automatically deploy on every push to main branch

**Build Settings:**
- Framework Preset: Next.js
- Build Command: `npm run build` (default)
- Output Directory: `.next` (default)
- **No Python configuration needed** - Vercel only uses Node.js

### Backend Deployment (Railway - Recommended)

**Note**: Railway needs BOTH Node.js AND Python. The backend spawns Python processes on-demand when `/api/chat` is called.

1. **Create New Project**:
   - Go to [railway.app](https://railway.app)
   - Create new project from GitHub repository
   - **Important**: Select root directory (NOT `backend/`) - Railway needs access to `nixpacks.toml` in root

2. **Python Installation**:
   - Railway will automatically detect `nixpacks.toml` in the root directory
   - This ensures Python 3.9 is installed during build
   - Python dependencies are installed from `Chatbot/backend/requirements.txt`
   - Verify in logs: Look for "✅ Python detected: python3" message

3. **Add PostgreSQL Database**:
   - Add PostgreSQL service to your project
   - Copy the connection string (use the **pooled** connection if available)
   - Add to environment variables as `DATABASE_URL`

4. **Configure Environment Variables**:
   - Add all variables from `backend/.env`
   - **Important**: Set `ALLOWED_ORIGINS` to your frontend URL
   - Set `NODE_ENV=production`
   - Set `ENABLE_CHATBOT=true` to enable chatbot
   - Use pooled Neon database URL if using Neon: `postgresql://...-pooler.../neondb?sslmode=require`

5. **Deploy**:
   - Railway will automatically detect `nixpacks.toml` and install Python
   - After deployment, run migrations: `railway run cd backend && npm run prisma:migrate`

6. **Health Check**:
   - Verify deployment: `https://your-backend.up.railway.app/health`
   - Check logs for Python detection: "✅ Python detected: python3"

**Why Python in Railway?** The backend calls Python scripts (`Chatbot/backend/chat_handler.py`) on-demand when users chat. Python is NOT needed in Vercel (frontend).

### Database Migration

After deployment, run database migrations:

```bash
# Local development
cd backend
npm run prisma:migrate

# Railway deployment
railway run npm run prisma:migrate

# Or via Railway CLI
railway run --service backend npm run prisma:migrate
```

### Chatbot Deployment

The chatbot is integrated directly into the backend and runs on-demand. No separate deployment is needed. However, ensure:

1. **Python is available** in your deployment environment:
   - **Railway**: The `nixpacks.toml` file in the root directory ensures Python 3.9 is installed
   - The build process automatically installs Python dependencies from `Chatbot/backend/requirements.txt`
   - Check deployment logs for "✅ Python detected: python3" message
   
2. **Dependencies are installed**: The backend will call Python scripts from `Chatbot/backend/`
   - Dependencies are installed during build via `nixpacks.toml`
   
3. **Environment variables**: Set `OPENWEATHER_API_KEY` for weather features

4. **Enable/Disable**: Set `ENABLE_CHATBOT=true` to enable, `false` to disable

**Troubleshooting Python Issues:**
- If you see "Python is not installed or not found in PATH":
  - Ensure `nixpacks.toml` exists in the root directory
  - Check Railway build logs for Python installation errors
  - Verify the build process completes successfully
  - The backend automatically detects Python at startup and on each request
  - Alternative: Add `runtime.txt` with `python-3.9` in root directory

If you want to deploy the chatbot as a separate service (optional):

```bash
# Deploy Chatbot/backend/ as separate Railway service
# Set ECOSENSE_API_URL to your main backend URL
# Set OPENWEATHER_API_KEY
# Start command: uvicorn main:app --host 0.0.0.0 --port $PORT
```

### Health Checks

Configure health check endpoints:
- Backend: `/health`
- Frontend: `/` (root route)

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] Dashboard loads and displays data correctly
- [ ] All navigation links work
- [ ] Alert banners appear for hazardous conditions
- [ ] Historical charts render correctly
- [ ] CSV export functionality works
- [ ] Feedback form submission works
- [ ] Mobile responsive design works
- [ ] Error states display properly

### Running Tests

```bash
# Backend tests (if implemented)
cd backend
npm test

# Frontend tests (if implemented)
cd frontend
npm test
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add some amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines

- Follow existing code style and conventions
- Write clear commit messages
- Add comments for complex logic
- Update documentation for new features
- Test thoroughly before submitting PR

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [OpenWeather API](https://openweathermap.org/api) - Weather data provider
- [AQICN](http://aqicn.org/api/) - Air quality data provider
- [Open-Meteo](https://open-meteo.com/) - Free historical weather data
- [Pakistan Meteorological Department (PMD)](https://www.pmd.gov.pk/) - Official weather alerts
- [Hugging Face](https://huggingface.co/) - AI models and transformers library
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Recharts](https://recharts.org/) - Data visualization library
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Railway](https://railway.app/) - Backend hosting platform
- [Vercel](https://vercel.com/) - Frontend hosting platform

---

## 📞 Support

For questions, issues, or contributions:

- Open an issue on GitHub
- Check the [Deployment Guide](DEPLOYMENT_GUIDE.md) for deployment instructions
- Review the API documentation above

---

**Built with ❤️ for environmental awareness**

*Making environmental data accessible, understandable, and actionable.*
