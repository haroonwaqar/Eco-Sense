"""
FastAPI Backend - Main Application
EcoSense Climate Assistant for Pakistan
This file sets up the FastAPI server and defines the /chat endpoint.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Dict, Optional
from climate_assistant import ClimateAssistant

# Initialize FastAPI app
app = FastAPI(
    title="EcoSense Climate Assistant API",
    description="AI-powered climate and weather assistant for Pakistan with real-time weather data",
    version="2.0.0"
)

# Enable CORS (Cross-Origin Resource Sharing)
# This allows the React frontend to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:3000"],  # Next.js and Vite ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the climate assistant (loaded once when server starts)
# This includes AI model, weather service, and climate knowledge base
climate_assistant = ClimateAssistant()

# Request/Response models using Pydantic
# These define the structure of data sent to and received from the API
class ChatRequest(BaseModel):
    """Request model for chat endpoint"""
    message: str  # The user's message

class ChatResponse(BaseModel):
    """Response model for chat endpoint"""
    reply: str  # The AI's reply
    metadata: Optional[Dict[str, Any]] = None  # Optional structured metadata for UI

@app.get("/")
def root():
    """Health check endpoint"""
    return {
        "status": "ok", 
        "message": "EcoSense Climate Assistant API is running",
        "features": [
            "Real-time environmental data from EcoSense database",
            "Active alerts and warnings",
            "Historical trends and analytics",
            "Climate information and patterns",
            "Climate change impacts and solutions",
            "AI-powered insights and recommendations"
        ]
    }

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Chat endpoint - accepts a user message and returns an AI-powered EcoSense assistant reply
    The assistant can provide:
    - Real-time environmental data from EcoSense database (temperature, AQI, humidity, etc.)
    - Active alerts and warnings for cities
    - Historical trends and analytics (7 days to 1 year)
    - Climate information and patterns for Pakistan
    - Climate change impacts and solutions
    - AI-generated insights and personalized recommendations
    - General environmental and climate-related conversation
    
    Args:
        request: ChatRequest containing the user's message
        
    Returns:
        ChatResponse containing the assistant's reply
        
    Raises:
        HTTPException: If there's an error processing the request
    """
    try:
        # Validate that message is not empty
        if not request.message or not request.message.strip():
            raise HTTPException(
                status_code=400,
                detail="Message cannot be empty"
            )
        
        # Generate reply using the climate assistant
        # The assistant intelligently routes to weather, climate info, or AI model
        result = climate_assistant.generate_response(request.message)
        # Backward compatibility: allow plain string
        if isinstance(result, str):
            return ChatResponse(reply=result)

        return ChatResponse(reply=result.get("reply", ""), metadata=result.get("metadata"))
        
    except Exception as e:
        # Log the error and return a user-friendly message
        print(f"Error in chat endpoint: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error generating reply: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    # Run the server on port 8001 (8000 may be blocked)
    # Using import string format for reload to work properly
    # Set reload=False if you don't need auto-reload (faster startup, model won't reload on code changes)
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)

