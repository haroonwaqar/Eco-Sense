# EcoSense Climate Assistant 🌍

A specialized AI-powered climate and weather assistant for Pakistan, built with FastAPI (backend) and React + TypeScript (frontend). Provides real-time weather data, climate information, and climate change awareness to help users stay alert and reduce climate impacts.

## 🎯 Features

- **🌤️ Real-time Weather Data**: Get current weather for any city in Pakistan
- **📊 Climate Information**: Comprehensive knowledge about Pakistan's climate patterns and seasons
- **⚠️ Weather Alerts**: Safety tips and alerts for heatwaves, monsoons, smog, and more
- **🌱 Climate Change Awareness**: Information about climate change impacts and solutions
- **🤖 AI-Powered Conversations**: Natural language understanding for climate-related queries
- **💬 Modern Chat UI**: Clean, responsive interface with smooth animations
- **🔔 Smart Alerts**: Context-aware tips based on current weather conditions
- **📍 City-Specific Data**: Weather and climate info for major Pakistani cities

## 📁 Project Structure

```
EcoSense Chatbot/
├── backend/                      # FastAPI backend
│   ├── main.py                  # FastAPI app and /chat endpoint
│   ├── climate_assistant.py     # Intelligent climate assistant (routes queries)
│   ├── weather_service.py       # Real-time weather API integration
│   ├── climate_knowledge.py     # Pakistan climate knowledge base
│   ├── model.py                 # Hugging Face model wrapper
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example             # Environment variables template
│   ├── start.sh                 # Startup script
│   └── .gitignore              # Python gitignore
│
├── frontend/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/          # React components
│   │   │   ├── ChatMessage.tsx      # Message display component
│   │   │   ├── MessageInput.tsx     # Input field component
│   │   │   └── LoadingIndicator.tsx  # Loading animation
│   │   ├── services/
│   │   │   └── api.ts           # API communication logic
│   │   ├── App.tsx              # Main app component
│   │   ├── main.tsx             # React entry point
│   │   └── *.css                # Component styles
│   ├── package.json             # Node.js dependencies
│   ├── vite.config.ts           # Vite configuration
│   └── tsconfig.json            # TypeScript configuration
│
└── README.md                     # This file
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+** (for backend)
- **Node.js 16+** and **npm** (for frontend)
- **Git** (optional, for cloning)

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   # On macOS/Linux:
   python3 -m venv venv
   source venv/bin/activate

   # On Windows:
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Set up environment variables:**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env and add your OpenWeatherMap API key
   # Get a free API key from: https://openweathermap.org/api
   # Free tier: 1,000 calls/day (more than enough for development)
   ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Start the FastAPI server:**
   ```bash
   python main.py
   # Or use the startup script:
   # ./start.sh
   ```

   The backend will start on `http://localhost:8000`

   **Note:** 
   - The first time you run this, Hugging Face will download the model (~500MB). This may take a few minutes.
   - Weather features require an OpenWeatherMap API key (free tier available).
   - Without the API key, the assistant will still work but weather queries will be limited.

### Frontend Setup

1. **Open a new terminal and navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The frontend will start on `http://localhost:5173` and should automatically open in your browser.

## 🎓 How It Works

### Backend Architecture

1. **`main.py`**: 
   - Sets up the FastAPI server with CORS enabled
   - Defines the `/chat` POST endpoint
   - Handles request validation and error handling

2. **`climate_assistant.py`**:
   - Intelligent routing system that detects user intent
   - Combines weather data, climate knowledge, and AI model
   - Provides context-aware responses

3. **`weather_service.py`**:
   - Fetches real-time weather data from OpenWeatherMap API
   - Formats weather information for display
   - Handles API errors gracefully

4. **`climate_knowledge.py`**:
   - Comprehensive knowledge base about Pakistan's climate
   - Information about seasons, cities, climate zones
   - Climate change impacts and safety tips

5. **`model.py`**:
   - Loads the Hugging Face model once when the server starts
   - Manages conversation history
   - Generates AI responses using the model

### Request Flow

```
User Message → FastAPI Endpoint → Climate Assistant
                                      ↓
                    ┌─────────────────┼─────────────────┐
                    ↓                 ↓                 ↓
            Weather Service    Climate Knowledge    AI Model
                    ↓                 ↓                 ↓
                    └─────────────────┼─────────────────┘
                                      ↓
                              Intelligent Response
```

### Frontend Flow

1. **`App.tsx`**: 
   - Manages chat state (messages, loading, errors)
   - Coordinates between components

2. **`MessageInput.tsx`**: 
   - Captures user input
   - Handles Enter key and button clicks

3. **`api.ts`**: 
   - Sends POST requests to the backend
   - Handles errors and network issues

4. **`ChatMessage.tsx`**: 
   - Displays individual messages with proper styling

## 🔧 Configuration

### Setting Up Weather API

1. **Get a free API key from OpenWeatherMap:**
   - Visit: https://openweathermap.org/api
   - Sign up for a free account
   - Get your API key from the dashboard
   - Free tier: 1,000 calls/day (60 calls/minute)

2. **Add the API key to your environment:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env and add: OPENWEATHER_API_KEY=your_key_here
   ```

3. **The assistant will automatically use the API key when available.**

### Changing the Model

To use a different Hugging Face model, edit `backend/model.py`:

```python
# In the ChatModel.__init__ method, change:
model_name: str = "microsoft/DialoGPT-small"
# To any other model, e.g.:
model_name: str = "microsoft/DialoGPT-medium"
```

**Note:** Larger models may require more memory and take longer to load.

### Changing API URL

If your backend runs on a different port, edit `frontend/src/services/api.ts`:

```typescript
const API_URL = 'http://localhost:8000'  // Change port if needed
```

### Adjusting Response Length

Edit `backend/model.py` in the `generate_reply` method:

```python
def generate_reply(self, user_message: str, max_length: int = 1000):
    # Change max_length to control response size
```

## 🐛 Troubleshooting

### Backend Issues

**Problem:** `ModuleNotFoundError` when running the backend
- **Solution:** Make sure you've activated your virtual environment and installed requirements

**Problem:** Model download is slow or fails
- **Solution:** The model is ~500MB. Ensure you have a stable internet connection. The model is cached after first download.

**Problem:** Out of memory errors
- **Solution:** Try using a smaller model or reduce `max_length` in `model.py`

### Frontend Issues

**Problem:** Can't connect to backend
- **Solution:** 
  1. Ensure the backend is running on port 8000
  2. Check that CORS is properly configured
  3. Verify the API_URL in `api.ts` matches your backend URL

**Problem:** `npm install` fails
- **Solution:** Make sure you have Node.js 16+ installed. Try deleting `node_modules` and `package-lock.json`, then run `npm install` again.

## 📝 Key Concepts Explained

### CORS (Cross-Origin Resource Sharing)
CORS allows the frontend (running on port 5173) to communicate with the backend (running on port 8000). Without CORS, browsers block these cross-origin requests for security.

### Virtual Environment
A Python virtual environment isolates your project's dependencies from other Python projects on your system. This prevents version conflicts.

### TypeScript
TypeScript adds type checking to JavaScript, helping catch errors before runtime. All `.ts` and `.tsx` files are TypeScript.

### React Hooks
- `useState`: Manages component state (like messages, loading status)
- `useEffect`: Runs code when component mounts or dependencies change (like auto-scrolling)
- `useRef`: References DOM elements directly (like the messages container)

## 💡 Example Queries

Try asking the assistant:

- **Weather Queries:**
  - "What's the weather in Karachi?"
  - "How's the temperature in Lahore?"
  - "Is it raining in Islamabad?"

- **Climate Information:**
  - "Tell me about Pakistan's climate"
  - "What's the monsoon season like?"
  - "Describe winter in Pakistan"

- **Climate Change:**
  - "How is climate change affecting Pakistan?"
  - "What are the impacts of global warming?"
  - "Tell me about glacier melting"

- **Alerts and Tips:**
  - "What should I do during a heatwave?"
  - "How to stay safe during monsoon?"
  - "Tips for dealing with smog"

- **City-Specific:**
  - "Climate in Karachi"
  - "Weather patterns in Lahore"
  - "Islamabad rainfall"

## 🎨 Customization Ideas

- **Add More Cities**: Edit `climate_knowledge.py` to add more Pakistani cities
- **Custom Alerts**: Add location-specific alerts in the knowledge base
- **Weather Widgets**: Create visual weather cards in the frontend
- **Historical Data**: Integrate historical weather data APIs
- **Notifications**: Add push notifications for severe weather alerts
- **Styling**: Modify the CSS files in `frontend/src/` to change colors, fonts, or layout
- **Model Parameters**: Adjust `temperature`, `top_k`, `top_p` in `model.py` for different response styles

## 📚 Learning Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Hugging Face Transformers](https://huggingface.co/docs/transformers/)

## 🤝 Contributing

Feel free to modify and extend this project! Some ideas:
- Add more cities and detailed climate data
- Implement weather forecasting (multi-day forecasts)
- Add visual weather charts and graphs
- Create location-based alerts system
- Add user preferences and saved locations
- Implement conversation history persistence
- Add support for multiple models
- Create a settings panel for model parameters
- Add markdown rendering for messages
- Integrate air quality data

## 📄 License

This project is open source and available for learning purposes.

---

**Happy Coding! 🚀**

