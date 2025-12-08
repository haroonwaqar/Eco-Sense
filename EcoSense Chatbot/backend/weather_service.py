"""
Weather Service Module
Fetches real-time weather data for cities in Pakistan using OpenWeatherMap API.
"""

import os
import requests
from typing import Optional, Dict, Any
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class WeatherService:
    """
    Service to fetch real-time weather data for Pakistan cities.
    Uses OpenWeatherMap API (free tier available).
    """
    
    def __init__(self):
        """Initialize the weather service with API key from environment"""
        # Get API key from environment variable
        self.api_key = os.getenv("OPENWEATHER_API_KEY", "")
        self.base_url = "http://api.openweathermap.org/data/2.5/weather"
        
        if not self.api_key:
            print("⚠️  Warning: OPENWEATHER_API_KEY not set. Weather features will be limited.")
    
    def get_weather(self, city: str, country: str = "PK") -> Dict[str, Any]:
        """
        Get current weather for a city in Pakistan.
        
        Args:
            city: Name of the city (e.g., "Karachi", "Lahore", "Islamabad")
            country: Country code (default: "PK" for Pakistan)
            
        Returns:
            Dictionary containing weather data or error information
        """
        if not self.api_key:
            return {
                "error": "Weather API key not configured",
                "message": "Please set OPENWEATHER_API_KEY environment variable"
            }
        
        try:
            # Build API request URL
            params = {
                "q": f"{city},{country}",
                "appid": self.api_key,
                "units": "metric"  # Use Celsius instead of Kelvin
            }
            
            # Make API request
            response = requests.get(self.base_url, params=params, timeout=10)
            
            # Handle specific error cases
            if response.status_code == 401:
                return {
                    "error": "Invalid API Key",
                    "message": "Your OpenWeatherMap API key is invalid or not activated. "
                             "New API keys can take 10 minutes to 2 hours to activate after signup. "
                             "Please check: https://home.openweathermap.org/api_keys"
                }
            elif response.status_code == 404:
                return {
                    "error": "City not found",
                    "message": f"Could not find weather data for {city}, Pakistan. Please check the city name."
                }
            
            response.raise_for_status()
            
            data = response.json()
            
            # Extract and format relevant weather information
            weather_info = {
                "city": data.get("name", city),
                "country": data.get("sys", {}).get("country", country),
                "temperature": round(data.get("main", {}).get("temp", 0), 1),
                "feels_like": round(data.get("main", {}).get("feels_like", 0), 1),
                "humidity": data.get("main", {}).get("humidity", 0),
                "pressure": data.get("main", {}).get("pressure", 0),
                "description": data.get("weather", [{}])[0].get("description", "").title(),
                "wind_speed": round(data.get("wind", {}).get("speed", 0) * 3.6, 1),  # Convert m/s to km/h
                "visibility": round(data.get("visibility", 0) / 1000, 1) if data.get("visibility") else None,  # Convert to km
                "clouds": data.get("clouds", {}).get("all", 0),
            }
            
            return weather_info
            
        except requests.exceptions.HTTPError as e:
            # More specific error handling
            if e.response.status_code == 401:
                return {
                    "error": "Invalid API Key",
                    "message": "Your OpenWeatherMap API key is invalid or not activated. "
                             "New API keys can take 10 minutes to 2 hours to activate after signup. "
                             "Please verify your key at: https://home.openweathermap.org/api_keys"
                }
            return {
                "error": "Weather API request failed",
                "message": f"HTTP {e.response.status_code}: {str(e)}"
            }
        except requests.exceptions.RequestException as e:
            return {
                "error": "Weather API request failed",
                "message": str(e)
            }
        except Exception as e:
            return {
                "error": "Error processing weather data",
                "message": str(e)
            }
    
    def format_weather_message(self, weather_data: Dict[str, Any]) -> str:
        """
        Format weather data into a user-friendly message.
        
        Args:
            weather_data: Dictionary containing weather information
            
        Returns:
            Formatted string message
        """
        if "error" in weather_data:
            return f"⚠️ Unable to fetch weather data: {weather_data.get('message', 'Unknown error')}"
        
        city = weather_data.get("city", "Unknown")
        temp = weather_data.get("temperature", 0)
        feels_like = weather_data.get("feels_like", 0)
        description = weather_data.get("description", "")
        humidity = weather_data.get("humidity", 0)
        wind_speed = weather_data.get("wind_speed", 0)
        visibility = weather_data.get("visibility")
        
        message = f"🌤️ Current Weather in {city}, Pakistan:\n\n"
        message += f"🌡️ Temperature: {temp}°C (feels like {feels_like}°C)\n"
        message += f"☁️ Conditions: {description}\n"
        message += f"💧 Humidity: {humidity}%\n"
        message += f"💨 Wind Speed: {wind_speed} km/h\n"
        
        if visibility:
            message += f"👁️ Visibility: {visibility} km\n"
        
        return message

