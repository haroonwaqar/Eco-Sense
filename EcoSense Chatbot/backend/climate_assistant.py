"""
Climate Assistant Module
Intelligently combines weather data, climate knowledge, and AI model to provide
comprehensive climate and weather assistance for Pakistan.
"""

import re
from model import ChatModel
from weather_service import WeatherService
from climate_knowledge import get_climate_info, PAKISTAN_CLIMATE_KNOWLEDGE, get_risk_assessment

class ClimateAssistant:
    """
    Smart assistant that handles weather queries, climate information, and general conversation
    related to Pakistan's climate and climate change.
    """
    
    def __init__(self):
        """Initialize the climate assistant with AI model and weather service"""
        print("Initializing Climate Assistant...")
        self.ai_model = ChatModel()
        self.weather_service = WeatherService()
        print("Climate Assistant ready!")
    
    def detect_intent(self, message: str) -> str:
        """
        Detect what the user is asking for.
        
        Returns:
            'weather' - wants current weather
            'climate' - wants climate information
            'alert' - wants alerts/tips
            'general' - general conversation
        """
        message_lower = message.lower()
        
        # Weather detection keywords
        weather_keywords = [
            "weather", "temperature", "temp", "rain", "raining", "sunny", 
            "cloudy", "wind", "humidity", "forecast", "current", "now",
            "today", "hot", "cold", "warm", "cool"
        ]
        
        # City / region names in Pakistan (including northern areas)
        pakistan_cities = [
            "karachi", "lahore", "islamabad", "peshawar", "quetta",
            "multan", "faisalabad", "rawalpindi", "sialkot", "hyderabad",
            "gujranwala", "sargodha", "bahawalpur", "sukkur", "larkana",
            "murree", "gilgit", "hunza", "chitral", "skardu", "kaghan", "naran"
        ]
        
        # Check if asking for weather
        if any(keyword in message_lower for keyword in weather_keywords):
            # Check if a city is mentioned
            if any(city in message_lower for city in pakistan_cities):
                return "weather"
            # If weather keyword but no city, still might be weather query
            if "weather" in message_lower or "temperature" in message_lower:
                return "weather"
        
        # Climate information keywords
        climate_keywords = [
            "climate", "season", "monsoon", "winter", "summer", "spring", "autumn",
            "rainfall", "precipitation", "climate change", "global warming"
        ]
        
        if any(keyword in message_lower for keyword in climate_keywords):
            return "climate"
        
        # Alert/tip + risk assessment keywords
        alert_keywords = [
            "alert", "warning", "tip", "advice", "what should i do", "how to",
            "prevent", "protect", "safety", "heatwave", "smog",
            "flood", "floods", "flooding",
            "hail", "hailstorm", "hail storm",
            "landslide", "landslides", "avalanche",
            "snow risk", "risk of", "any risk", "danger"
        ]
        
        if any(keyword in message_lower for keyword in alert_keywords):
            return "alert"
        
        return "general"
    
    def extract_city(self, message: str) -> str:
        """
        Extract city name from user message.
        
        Returns:
            City name or None if not found
        """
        pakistan_cities = {
            "karachi": "Karachi",
            "lahore": "Lahore",
            "islamabad": "Islamabad",
            "peshawar": "Peshawar",
            "quetta": "Quetta",
            "multan": "Multan",
            "faisalabad": "Faisalabad",
            "rawalpindi": "Rawalpindi",
            "sialkot": "Sialkot",
            "hyderabad": "Hyderabad",
            "gujranwala": "Gujranwala",
            "sargodha": "Sargodha",
            "bahawalpur": "Bahawalpur",
            "sukkur": "Sukkur",
            "larkana": "Larkana",
            "murree": "Murree",
            "gilgit": "Gilgit",
            "hunza": "Hunza",
            "chitral": "Chitral",
            "skardu": "Skardu",
            "kaghan": "Kaghan",
            "naran": "Naran"
        }
        
        message_lower = message.lower()
        for city_key, city_name in pakistan_cities.items():
            if city_key in message_lower:
                return city_name
        
        # Default to major cities if no city mentioned
        return None
    
    def generate_response(self, user_message: str) -> str:
        """
        Generate an intelligent response combining weather, climate knowledge, and AI.
        
        Args:
            user_message: The user's message
            
        Returns:
            Comprehensive response with relevant information
        """
        intent = self.detect_intent(user_message)
        
        # Handle weather queries
        if intent == "weather":
            city = self.extract_city(user_message)
            if not city:
                # Ask which city or provide general info
                city = "Karachi"  # Default
                response = "I'll check the weather. Which city would you like to know about? "
                response += "For now, here's the weather in Karachi:\n\n"
            else:
                response = ""
            
            weather_data = self.weather_service.get_weather(city)
            weather_message = self.weather_service.format_weather_message(weather_data)
            
            # Add climate context and tips
            if "error" not in weather_data:
                temp = weather_data.get("temperature", 0)
                description = weather_data.get("description", "").lower()
                
                # Add relevant alerts/tips based on weather
                tips = []
                if temp > 35:
                    tips.append("🌡️ High temperature alert! Stay hydrated and avoid outdoor activities during peak hours.")
                if "rain" in description or "drizzle" in description:
                    tips.append("🌧️ Rain detected. Be cautious on roads and stay safe!")
                if temp < 10:
                    tips.append("🧥 Cold weather! Dress warmly and take care of vulnerable people.")
                
                if tips:
                    weather_message += "\n\n💡 Tips:\n" + "\n".join(tips)
            
            return response + weather_message
        
        # Handle climate information queries
        elif intent == "climate":
            climate_info = get_climate_info(user_message)
            if climate_info:
                # Enhance with AI if needed
                enhanced_prompt = f"""You are a climate assistant for Pakistan. A user asked: "{user_message}"
                
Here is the factual information: {climate_info}

Provide a helpful, friendly response that includes this information and adds context or helpful suggestions."""
                
                ai_response = self.ai_model.generate_reply(enhanced_prompt)
                return climate_info + "\n\n" + ai_response
            else:
                # Use AI to answer general climate questions
                climate_context = "You are a helpful climate assistant for Pakistan. Focus on Pakistan's climate, weather patterns, and climate change impacts. "
                enhanced_message = climate_context + user_message
                return self.ai_model.generate_reply(enhanced_message)
        
        # Handle alert/tip and risk queries
        elif intent == "alert":
            # First, try to answer from structured knowledge (heatwave, monsoon, smog, etc.)
            climate_info = get_climate_info(user_message)
            if climate_info:
                return climate_info

            # Then, handle explicit risk questions (flood, hail, landslide, snow, etc.)
            msg_lower = user_message.lower()
            hazard = None
            if "hail" in msg_lower:
                hazard = "hailstorm"
            elif "flood" in msg_lower:
                hazard = "flooding"
            elif "landslide" in msg_lower or "avalanche" in msg_lower or "snow" in msg_lower:
                hazard = "snow / landslide / avalanche"

            if hazard:
                city = self.extract_city(user_message) or "northern Pakistan"
                risk_text = get_risk_assessment(city, hazard)
                # Make the answer a bit more conversational using the model, but keep facts intact
                prompt = (
                    "You are EcoSense, a careful climate safety assistant for Pakistan. "
                    "Do NOT invent forecasts. The following text is factual guidance; "
                    "you may lightly rephrase it to be friendly and clear, but keep all safety points:\n\n"
                    f"{risk_text}\n\nEcoSense:"
                )
                ai_reply = self.ai_model.generate_reply(prompt)
                return risk_text + "\n\n" + ai_reply

            # Fallback: generic safety advice via AI, but still focused on climate
            alert_context = (
                "You are a climate safety assistant for Pakistan. "
                "Provide helpful alerts, tips, and safety advice related to weather and climate. "
                "If you are not sure about exact forecast risk, clearly say that you cannot give live forecasts "
                "and focus on general safety guidance."
            )
            enhanced_message = alert_context + " " + user_message
            return self.ai_model.generate_reply(enhanced_message)
        
        # General conversation - use AI with climate focus
        else:
            # Add context to make the AI climate-focused
            climate_context = """You are EcoSense, a friendly climate assistant for Pakistan. 
You help users understand Pakistan's weather, climate patterns, and climate change impacts.
You provide real-time weather updates, climate information, and practical tips to help people stay safe and reduce climate change effects.
Be conversational, helpful, and focus on Pakistan's climate context."""
            
            enhanced_message = climate_context + "\n\nUser: " + user_message + "\nEcoSense:"
            return self.ai_model.generate_reply(enhanced_message)
    
    def reset_conversation(self):
        """Reset the conversation history"""
        self.ai_model.reset_conversation()

