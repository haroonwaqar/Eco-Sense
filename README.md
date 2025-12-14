# EcoSense 🌱

> A comprehensive real-time environmental monitoring and analytics platform for tracking air quality, weather conditions, and environmental trends across multiple cities.

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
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
- **Historical Analytics**: Comprehensive data visualization with customizable time ranges (7 days to 1 year)
- **AI-Powered Chatbot**: Climate assistant with real-time weather data, climate information, and safety tips for Pakistan
- **User Feedback System**: Integrated feedback mechanism for continuous improvement
- **Reliability Features**: Built-in error handling, stale data detection, and system failure logging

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
- Threshold-based alerting for:
  - Air Quality Index (AQI)
  - Temperature extremes
  - Humidity levels
  - Rainfall intensity

### 📊 Historical Data Analytics

- Interactive line charts for all environmental metrics
- Tabbed interface for easy navigation (AQI, Temperature, Humidity, Rainfall)
- Flexible time range selection (7 days, 30 days, 90 days, 6 months, 1 year)
- Dynamic date formatting based on selected range
- CSV export functionality for data analysis
- Hover tooltips with detailed information

### 🤖 AI-Powered Climate Chatbot

- **Real-time Weather Queries**: Ask about current weather conditions for any city in Pakistan
- **Climate Information**: Get detailed information about Pakistan's climate patterns, seasons, and zones
- **Safety Alerts & Tips**: Receive weather alerts, safety tips, and risk assessments
- **Climate Change Insights**: Learn about climate change impacts and solutions specific to Pakistan
- **Natural Language Processing**: Conversational AI powered by Hugging Face models
- **Integrated Experience**: Seamlessly integrated into the main application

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

### External APIs

- **OpenWeather API**: Weather data (temperature, humidity, rainfall, conditions)
- **AQICN API**: Air Quality Index data
- **Open-Meteo API**: Historical weather data (free alternative)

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
         │                           ▼
         │                  ┌──────────────────┐
         │                  │                  │
         │                  │  External APIs   │
         │                  │  (OpenWeather,   │
         │                  │   AQICN)         │
         │                  │                  │
         │                  └──────────────────┘
         │
         ▼
┌─────────────────┐
│                 │
│  Scheduled Jobs │
│   (node-cron)   │
│                 │
└─────────────────┘
```

### Data Flow

1. **Data Collection**: Scheduled cron jobs fetch environmental data from external APIs every 10 minutes
2. **Data Storage**: Collected data is stored in PostgreSQL with Prisma ORM
3. **Alert Detection**: Automatic analysis triggers alerts for hazardous conditions
4. **API Serving**: Express.js API serves data to the frontend
5. **UI Rendering**: Next.js frontend displays data with real-time updates

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.0 or higher
- **Python** 3.8 or higher (for chatbot backend)
- **npm** or **yarn** package manager
- **pip** (Python package manager)
- **PostgreSQL** database (local or cloud-hosted like Neon)
- **OpenWeather API Key** ([Get one here](https://openweathermap.org/api)) - Required for chatbot weather features
- **AQICN API Token** (optional, demo token available for development)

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

**Note**: The backend server automatically starts the Python chatbot server when you run `npm run dev` or `npm start`. The chatbot runs on port 8001 and is proxied through the main API at `/api/chat`.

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
- **Chatbot API**: http://localhost:5000/api/chat (proxied through main backend)
- **Chatbot Direct**: http://localhost:8001 (internal, managed by backend)

**Quick Start**: Simply run these two commands:
1. `cd backend && npm run dev` - Starts both Express and Python chatbot servers
2. `cd frontend && npm run dev` - Starts the Next.js frontend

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
- Climate information: "Tell me about Pakistan's climate"
- Safety tips: "What should I do during a heatwave?"
- Risk assessments: "Is there a flood risk in northern Pakistan?"

---

## 📁 Project Structure

```
ECOSENSE/
├── backend/
│   ├── prisma/
│   │   ├── migrations/              # Database migration files
│   │   └── schema.prisma            # Prisma schema definition
│   ├── routes/
│   │   ├── alerts.js                # Alert management routes
│   │   ├── environment.js           # Environmental data routes
│   │   └── feedback.js              # Feedback routes
│   ├── services/
│   │   ├── alertService.js          # Alert detection logic
│   │   ├── environmentService.js    # API integration & data fetching
│   │   ├── historicalDataService.js # Historical data population
│   │   └── reliabilityService.js    # Error handling & retry logic
│   ├── server.js                    # Express server setup
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── alerts/
│   │   │   └── page.tsx             # Alerts page
│   │   ├── chat/
│   │   │   └── page.tsx             # Chatbot page
│   │   ├── feedback/
│   │   │   └── page.tsx             # Feedback page
│   │   ├── history/
│   │   │   └── page.tsx             # Historical analytics page
│   │   ├── layout.tsx               # Root layout
│   │   ├── page.tsx                 # Dashboard (home page)
│   │   └── globals.css              # Global styles
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatMessage.tsx      # Chat message component
│   │   │   ├── MessageInput.tsx     # Message input component
│   │   │   └── LoadingIndicator.tsx # Loading indicator
│   │   ├── AlertBanner.tsx          # Alert notification component
│   │   ├── DataStatusChip.tsx        # Data status indicator
│   │   ├── FeedbackForm.tsx         # Feedback form component
│   │   ├── LiveStatCard.tsx          # Stat card component
│   │   ├── TopNavigation.tsx        # Navigation bar
│   │   └── ui/                      # shadcn/ui components
│   ├── lib/
│   │   ├── api.ts                   # API client functions
│   │   └── utils.ts                 # Utility functions
│   ├── package.json
│   └── .env.example
│
├── Chatbot/
│   ├── backend/
│   │   ├── main.py                  # FastAPI server
│   │   ├── climate_assistant.py    # Main assistant logic
│   │   ├── climate_knowledge.py    # Climate knowledge base
│   │   ├── model.py                 # AI model wrapper
│   │   ├── weather_service.py       # Weather API integration
│   │   └── requirements.txt        # Python dependencies
│   └── frontend/                    # (Legacy - now integrated into main frontend)
│
├── README.md                         # This file
├── SETUP.md                          # Detailed setup guide
└── .gitignore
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
AQICN_API_KEY=demo  # Optional: demo token works for development

# Server Configuration
PORT=5000
CHATBOT_PORT=8001  # Port for Python chatbot server (managed automatically)
NODE_ENV=development

# Data Collection Configuration
CITIES=Lahore,Karachi,Islamabad,London,New York,Tokyo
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

1. **Push to GitHub**: Ensure your code is in a GitHub repository

2. **Import to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your repository

3. **Configure Environment Variables**:
   - Add `NEXT_PUBLIC_API_URL` pointing to your backend API

4. **Deploy**: Vercel will automatically deploy on every push to main branch

**Build Settings:**
- Framework Preset: Next.js
- Build Command: `npm run build` (default)
- Output Directory: `.next` (default)

### Backend Deployment (Render/Railway)

#### Option 1: Render

1. **Create Web Service**:
   - Go to [render.com](https://render.com)
   - Create new "Web Service"
   - Connect your GitHub repository

2. **Configure Build Settings**:
   - **Build Command**: `cd backend && npm install && npm run prisma:generate`
   - **Start Command**: `cd backend && npm start`
   - **Environment**: Node

3. **Add Environment Variables**:
   - Copy all variables from `backend/.env`
   - Add to Render's environment variables section

4. **Set Up PostgreSQL Database**:
   - Create new PostgreSQL database on Render
   - Copy connection string to `DATABASE_URL`
   - Run migrations: `npm run prisma:migrate`

#### Option 2: Railway

1. Create new project on [railway.app](https://railway.app)
2. Connect GitHub repository
3. Add PostgreSQL service
4. Configure environment variables
5. Deploy

### Database Migration

After deployment, run database migrations:

```bash
cd backend
npm run prisma:migrate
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
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Recharts](https://recharts.org/) - Data visualization library
- [Prisma](https://www.prisma.io/) - Next-generation ORM

---

## 📞 Support

For questions, issues, or contributions:

- Open an issue on GitHub
- Check the [documentation](SETUP.md)
- Review the [FAQ](#) (coming soon)

---

**Built with ❤️ for environmental awareness**

*Making environmental data accessible, understandable, and actionable.*
