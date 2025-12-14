# EcoSense AI Chatbot - Enhanced Version

## 🚀 What's New

The chatbot has been upgraded to be a **truly AI-powered EcoSense assistant** with:

### ✨ New Features

1. **Real-Time EcoSense Data Integration**
   - Accesses actual environmental data from EcoSense database
   - Shows current AQI, temperature, humidity, and conditions
   - Displays data freshness status

2. **Active Alerts Integration**
   - Shows real-time alerts from EcoSense alert system
   - Categorizes alerts by severity (Hazardous, Critical, Warning)
   - Provides context-aware safety recommendations

3. **Historical Trends & Analytics**
   - Queries historical data (7 days to 1 year)
   - Analyzes trends and patterns
   - Provides AI-generated insights on data trends

4. **Enhanced AI Capabilities**
   - Context-aware responses using current environmental data
   - Personalized recommendations based on actual conditions
   - Better understanding of environmental queries

5. **Improved Intent Detection**
   - Detects weather/environmental queries
   - Detects alerts queries
   - Detects historical trends queries
   - Better routing to appropriate data sources

## 🔧 Setup

### 1. Environment Variables

Create `Chatbot/backend/.env` file:

```env
OPENWEATHER_API_KEY=your_openweather_api_key_here
ECOSENSE_API_URL=http://localhost:5000
```

**Important**: The chatbot now requires the EcoSense backend to be running to access real data!

### 2. Install Dependencies

```bash
cd Chatbot/backend
pip install -r requirements.txt
```

### 3. Start the Chatbot

```bash
python main.py
```

Or the backend will start it automatically when you run `npm run dev` in the backend directory.

## 💬 Example Queries

### Real-Time Data
- "What's the current environmental status in Lahore?"
- "Show me the AQI in Karachi"
- "What are the current conditions in Islamabad?"

### Alerts
- "Are there any active alerts?"
- "Show me alerts for Lahore"
- "What warnings are active?"

### Historical Trends
- "What are the trends for the last month?"
- "How has air quality changed in Karachi over the past year?"
- "Show me historical data for Lahore"

### Climate Information
- "Tell me about Pakistan's climate"
- "What's the monsoon season like?"
- "Climate change impacts in Pakistan"

### AI-Powered Insights
- "What should I know about the environment today?"
- "Give me recommendations based on current conditions"
- "Analyze the environmental trends"

## 🎯 How It Works

1. **Intent Detection**: Analyzes user message to determine what they want
2. **Data Fetching**: Retrieves relevant data from EcoSense API
3. **AI Processing**: Uses AI model to generate contextual, helpful responses
4. **Data Integration**: Combines real data with AI insights

## 🔗 Integration Points

The chatbot connects to:
- `/api/environment` - Current environmental data
- `/api/alerts` - Active alerts
- `/api/environment/history` - Historical data and trends

Make sure the EcoSense backend is running on port 5000!

## 🚀 Next Steps

To further enhance the chatbot:
1. Add support for comparing cities
2. Add predictive insights based on trends
3. Add personalized recommendations
4. Add support for data visualization explanations
5. Integrate with more environmental data sources

