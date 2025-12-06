# 🌱 Eco Sense - Environmental Monitoring & Analytics

A full-stack real-time environmental monitoring and analytics platform that displays air quality, weather data, and historical environmental trends.

## 🚀 Features

- **Real-Time Dashboard**: Live weather and AQI data with auto-refresh every 10 minutes
- **Historical Analytics**: View trends and patterns with interactive charts
- **Multi-City Support**: Monitor multiple cities simultaneously
- **Color-Coded AQI**: Visual indicators for air quality levels
- **Responsive Design**: Beautiful UI built with Tailwind CSS and shadcn/ui

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** (React)
- **Tailwind CSS** for styling
- **shadcn/ui** for UI components
- **Recharts** for data visualization
- **TypeScript** for type safety

### Backend
- **Node.js** with Express
- **PostgreSQL** database
- **Prisma ORM** for database management
- **node-cron** for scheduled data collection

### APIs
- **OpenWeather API** for weather data
- **AQICN API** for air quality data

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database
- OpenWeather API key ([Get one here](https://openweathermap.org/api))
- AQICN API token (optional, demo token works for development)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd ECOSENSE
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env and add your configuration:
# - DATABASE_URL (PostgreSQL connection string)
# - OPENWEATHER_API_KEY
# - AQICN_API_KEY (optional)
# - PORT (default: 5000)
# - CITIES (comma-separated list)

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start the server (development)
npm run dev

# Or start in production
npm start
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Edit .env.local and set:
# NEXT_PUBLIC_API_URL=http://localhost:5000

# Start development server
npm run dev
```

### 4. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/health

## 📁 Project Structure

```
ECOSENSE/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── routes/
│   │   └── environment.js          # API routes
│   ├── services/
│   │   └── environmentService.js   # API integration logic
│   ├── server.js                   # Express server
│   └── package.json
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                # Dashboard page
│   │   ├── analytics/
│   │   │   └── page.tsx            # Analytics page
│   │   ├── layout.tsx              # Root layout
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   └── ui/                     # shadcn/ui components
│   ├── lib/
│   │   ├── api.ts                  # API client
│   │   └── utils.ts                # Utility functions
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

### GET `/api/environment?city=Lahore`
Fetches current environmental data for a city.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "city": "Lahore",
    "temperature": 25.5,
    "humidity": 65,
    "aqi": 120,
    "condition": "Clear",
    "timestamp": "2024-01-15T10:00:00Z",
    "aqiStatus": "unhealthy-sensitive",
    "aqiColor": "#FF7E00"
  }
}
```

### GET `/api/environment/history?city=Lahore&range=7d`
Fetches historical environmental data.

**Query Parameters:**
- `city`: City name (default: "Lahore")
- `range`: Time range (e.g., "7d", "30d", "90d")

**Response:**
```json
{
  "success": true,
  "data": [...],
  "summary": {
    "averageAQI": 115,
    "averageTemperature": 24.3,
    "totalReadings": 1008,
    "period": "7 days"
  }
}
```

## 🗄️ Database Schema

```prisma
model EnvironmentalData {
  id          Int      @id @default(autoincrement())
  city        String
  temperature Float
  humidity    Float
  aqi         Int
  condition   String
  timestamp   DateTime @default(now())

  @@index([city])
  @@index([timestamp])
}
```

## 🔄 Scheduled Data Collection

The backend automatically collects and stores environmental data every 10 minutes using `node-cron`. The cities to monitor can be configured in the `.env` file:

```
CITIES=Lahore,Karachi,Islamabad
```

## 🚢 Deployment

### Frontend (Vercel)

1. Push your code to GitHub
2. Import project in Vercel
3. Set environment variable: `NEXT_PUBLIC_API_URL`
4. Deploy

### Backend (Render)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set build command: `cd backend && npm install && npm run prisma:generate`
4. Set start command: `cd backend && npm start`
5. Add environment variables from `.env`
6. Set up PostgreSQL database on Render
7. Run migrations: `npm run prisma:migrate`

## 📝 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@host:5432/dbname
OPENWEATHER_API_KEY=your_key_here
AQICN_API_KEY=demo
PORT=5000
CITIES=Lahore,Karachi,Islamabad
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## 🎨 Features in Detail

### Dashboard
- Real-time weather and AQI display
- Color-coded AQI indicators
- Auto-refresh every 10 minutes
- Manual refresh button
- City selector
- AQI scale reference

### Analytics
- Temperature trend charts
- AQI trend charts
- Combined comparison views
- Humidity bar charts
- Summary statistics
- Customizable time ranges (7d, 30d, 90d)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- OpenWeather API for weather data
- AQICN for air quality data
- shadcn/ui for beautiful UI components
- Recharts for data visualization

---

Made with ❤️ for environmental awareness
