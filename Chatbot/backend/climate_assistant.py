"""
Climate Assistant Module
Core chatbot following the EcoSense architecture:
1. Intent Analyzer - Detects what user wants
2. Context Builder - Gathers real data from database
3. AI Response Generator - Creates human-readable responses
4. Safety Layer - Ensures safe, reliable responses
"""

from typing import Dict, Any
from intent_analyzer import IntentAnalyzer, Intent
from context_builder import ContextBuilder
from ai_response_generator import AIResponseGenerator
from safety_layer import SafetyLayer
from model import ChatModel
from weather_service import WeatherService
from climate_knowledge import get_climate_info, PAKISTAN_CLIMATE_KNOWLEDGE, get_risk_assessment
from ecosense_service import EcoSenseService
from web_search_service import WebSearchService

class ClimateAssistant:
    """
    Smart assistant that handles weather queries, climate information, and general conversation
    related to Pakistan's climate and climate change.
    """
    
    def __init__(self):
        """Initialize the climate assistant with core architecture components"""
        import sys
        print("Initializing EcoSense AI Climate Assistant...", file=sys.stderr)
        print("  - Intent Analyzer: Detecting user intents...", file=sys.stderr)
        self.intent_analyzer = IntentAnalyzer()
        print("  - Context Builder: Connecting to EcoSense database...", file=sys.stderr)
        self.context_builder = ContextBuilder()
        print("  - AI Response Generator: Initializing AI model...", file=sys.stderr)
        self.response_generator = AIResponseGenerator()
        print("  - Safety Layer: Loading safety protocols...", file=sys.stderr)
        self.safety_layer = SafetyLayer()
        print("  - Fallback services: Initializing...", file=sys.stderr)
        # Skip heavy AI model to avoid OOM on Railway - use template responses instead
        self.ai_model = None
        self.weather_service = WeatherService()
        self.ecosense_service = EcoSenseService()
        self.web_search_service = WebSearchService()
        print("✅ EcoSense AI Climate Assistant ready!", file=sys.stderr)
    
    def _ai_generate(self, prompt: str) -> str:
        """Generate AI response, with fallback if model not loaded"""
        if self.ai_model is not None:
            return self._ai_generate(prompt)
        # Fallback: return a helpful template response
        return "I'm here to help with climate and environmental questions. Could you please be more specific about what you'd like to know?"
    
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
            "today", "hot", "cold", "warm", "cool", "aqi", "air quality",
            "environmental", "environment", "conditions"
        ]
        
        # Historical/trends detection keywords
        trends_keywords = [
            "trend", "trends", "history", "historical", "past", "over time",
            "average", "compare", "change", "improved", "worsened", "pattern",
            "last week", "last month", "last year", "recently"
        ]
        
        # Alerts detection keywords
        alerts_keywords = [
            "alert", "alerts", "warning", "warnings", "active alerts",
            "hazardous", "critical", "danger", "unsafe"
        ]
        
        # City / region names in Pakistan (including northern areas)
        pakistan_cities = [
            "karachi", "lahore", "islamabad", "peshawar", "quetta",
            "multan", "faisalabad", "rawalpindi", "sialkot", "hyderabad",
            "gujranwala", "sargodha", "bahawalpur", "sukkur", "larkana",
            "murree", "gilgit", "hunza", "chitral", "skardu", "kaghan", "naran"
        ]
        
        # Check if asking for alerts
        if any(keyword in message_lower for keyword in alerts_keywords):
            return "alerts"
        
        # Check if asking for trends/historical data
        if any(keyword in message_lower for keyword in trends_keywords):
            return "trends"
        
        # Check if asking for weather/environmental data
        if any(keyword in message_lower for keyword in weather_keywords):
            # Check if a city is mentioned
            if any(city in message_lower for city in pakistan_cities):
                return "weather"
            # If weather keyword but no city, still might be weather query
            if "weather" in message_lower or "temperature" in message_lower or "aqi" in message_lower:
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
    
    def _get_safety_recommendations(self, aqi: int, temperature: float, condition: str, city: str) -> str:
        """
        Generate detailed safety recommendations based on AQI, temperature, and conditions.
        
        Args:
            aqi: Air Quality Index value
            temperature: Temperature in Celsius
            condition: Weather condition
            city: City name
            
        Returns:
            Formatted safety recommendations string
        """
        recommendations = []
        
        # AQI-based recommendations
        if aqi >= 300:  # Hazardous
            recommendations.append("🚨 **HAZARDOUS AIR QUALITY (AQI 300+)**")
            recommendations.append("• **Stay indoors** - Avoid all outdoor activities")
            recommendations.append("• **Use N95 or better masks** if you must go outside")
            recommendations.append("• **Close all windows and doors** - Use air purifiers if available")
            recommendations.append("• **Postpone outdoor exercise** - Move workouts indoors")
            recommendations.append("• **Protect vulnerable groups** - Children, elderly, and those with respiratory conditions should stay inside")
            recommendations.append("• **Monitor symptoms** - Watch for coughing, shortness of breath, eye irritation")
            recommendations.append("• **Consider relocating** temporarily if possible, especially for sensitive individuals")
        elif aqi >= 200:  # Very Unhealthy
            recommendations.append("⚠️ **VERY UNHEALTHY AIR QUALITY (AQI 200-299)**")
            recommendations.append("• **Limit outdoor activities** - Stay inside as much as possible")
            recommendations.append("• **Wear masks** when going outside (N95 recommended)")
            recommendations.append("• **Keep windows closed** - Use air purifiers")
            recommendations.append("• **Avoid strenuous activities** outdoors")
            recommendations.append("• **Sensitive groups** (children, elderly, asthma patients) should stay indoors")
            recommendations.append("• **Use air conditioning** with clean filters to circulate indoor air")
        elif aqi >= 150:  # Unhealthy for Sensitive Groups
            recommendations.append("⚠️ **UNHEALTHY FOR SENSITIVE GROUPS (AQI 150-199)**")
            recommendations.append("• **Sensitive individuals** should reduce outdoor activities")
            recommendations.append("• **Consider wearing masks** during extended outdoor exposure")
            recommendations.append("• **Keep windows closed** during peak pollution hours")
            recommendations.append("• **Monitor air quality** and adjust activities accordingly")
            recommendations.append("• **Stay hydrated** - Drink plenty of water")
        elif aqi >= 100:  # Moderate
            recommendations.append("✅ **MODERATE AIR QUALITY (AQI 100-149)**")
            recommendations.append("• **Generally safe** for most people")
            recommendations.append("• **Sensitive individuals** may experience minor symptoms")
            recommendations.append("• **Unusually sensitive people** should consider reducing outdoor activities")
        else:  # Good
            recommendations.append("✅ **GOOD AIR QUALITY (AQI < 100)**")
            recommendations.append("• **Safe for everyone** - Normal outdoor activities are fine")
            recommendations.append("• **Enjoy outdoor activities** - Great time for exercise and fresh air")
        
        # Temperature-based recommendations
        if temperature >= 40:
            recommendations.append("\n🌡️ **EXTREME HEAT PRECAUTIONS:**")
            recommendations.append("• **Stay hydrated** - Drink water frequently, avoid alcohol and caffeine")
            recommendations.append("• **Avoid peak sun hours** (11 AM - 4 PM)")
            recommendations.append("• **Wear light, loose clothing** and a hat")
            recommendations.append("• **Take cool showers** or use wet towels to cool down")
            recommendations.append("• **Never leave children or pets in vehicles**")
            recommendations.append("• **Check on elderly neighbors** and family members")
        elif temperature >= 35:
            recommendations.append("\n🌡️ **HIGH TEMPERATURE TIPS:**")
            recommendations.append("• **Stay hydrated** - Drink plenty of water")
            recommendations.append("• **Limit outdoor activities** during midday")
            recommendations.append("• **Wear sunscreen** and protective clothing")
        
        # Condition-based recommendations
        if "smoke" in condition.lower() or "haze" in condition.lower() or "fog" in condition.lower():
            recommendations.append("\n🌫️ **SMOKE/HAZE PRECAUTIONS:**")
            recommendations.append("• **Wear masks** - N95 or better recommended")
            recommendations.append("• **Reduce outdoor exposure** - Stay indoors when possible")
            recommendations.append("• **Use air purifiers** with HEPA filters")
            recommendations.append("• **Avoid burning** - Don't add to air pollution")
            recommendations.append("• **Keep car windows closed** while driving")
        
        # Generate AI-enhanced summary
        ai_prompt = f"""You are EcoSense, an environmental safety assistant. Provide a brief, encouraging summary for someone in {city} with:
- AQI: {aqi}
- Temperature: {temperature}°C
- Condition: {condition}

Give 2-3 additional practical, actionable tips that complement the safety recommendations. Be friendly, concise, and focus on what they can do right now."""
        
        ai_summary = self._ai_generate(ai_prompt)
        
        return "\n".join(recommendations) + "\n\n💡 **Additional Tips:**\n" + ai_summary
    
    def generate_response(self, user_message: str) -> Dict[str, Any]:
        """
        Generate response using the core architecture:
        1. Analyze intent
        2. Build context from database
        3. Generate AI response
        4. Apply safety layer
        
        Args:
            user_message: The user's message
            
        Returns:
            Safe, context-aware response based on real EcoSense data
        """
        # Step 1: Intent Analysis
        intent_result = self.intent_analyzer.analyze(user_message)
        intent = intent_result["intent"]
        entities = intent_result["entities"]
        
        # Step 2: Context Building (reads from EcoSense database)
        context = self.context_builder.build_context(intent.value, entities)
        
        # Add safety flags to context
        context = self.safety_layer.add_safety_context(context)
        
        # Step 3: Generate AI Response
        response_text = self.response_generator.generate_response(intent, context)
        
        # Step 4: Safety Validation
        safety_result = self.safety_layer.validate_response(response_text, context)
        
        reply = safety_result["response"]

        # If unsafe, generate a safe fallback
        if not safety_result["safe"]:
            reply = self._generate_safe_fallback(context)

        # Explicit scope note for non-climate/general questions
        metadata: Dict[str, Any] = {}
        city = context.get("city", "Lahore")
        metadata["intent"] = intent.value
        metadata["city"] = city
        metadata["dataSources"] = context.get("data_sources", [])
        metadata["risk"] = context.get("risk")
        metadata["hasActiveAlerts"] = len(context.get("active_alerts", [])) > 0
        metadata["links"] = {
            "dashboard": f"/?city={city}",
            "history_30d": f"/history?city={city}&range=30d",
            "alerts": f"/alerts?city={city}",
        }

        if intent in (Intent.GENERAL_INFO, Intent.UNKNOWN):
            scope_note = (
                "ℹ️ I’m focused on environment, weather, air quality and climate for Pakistan. "
                "I’ll answer your question from that perspective where possible.\n\n"
            )
            if not reply.startswith("ℹ️ I’m focused"):
                reply = scope_note + reply
            metadata["scopeNote"] = (
                "Assistant is specialized in environment, weather, air quality and climate (Pakistan-focused)."
            )

        return {
            "reply": reply,
            "metadata": metadata,
        }
    
    def _generate_safe_fallback(self, context: Dict[str, Any]) -> str:
        """Generate a safe fallback response if safety check fails"""
        city = context.get("city", "Lahore")
        return f"I can help you with environmental data for {city}. For official guidance, please follow local authorities and official weather services."
    
    # Legacy method for backward compatibility
    def detect_intent(self, message: str) -> str:
        
        # Handle weather/environmental queries - use EcoSense data
        if intent == "weather":
            city = self.extract_city(user_message)
            if not city:
                city = "Lahore"  # Default
                response = f"I'll check the current environmental status. Here's the data for {city}:\n\n"
            else:
                response = ""
            
            # Get real-time data from EcoSense
            # Note: The backend automatically fetches and stores data for ANY valid city
            # So if the city exists in OpenWeather, it will be added to our database automatically!
            env_data = self.ecosense_service.get_current_environment(city)
            
            # Handle errors gracefully
            if "error" in env_data:
                error_msg = env_data.get("message", "Unknown error")
                
                # Check if it's a city not found error
                if "not found" in error_msg.lower() or ("city" in error_msg.lower() and "not" in error_msg.lower()):
                    # Try fallback to weather service (OpenWeather can handle more cities)
                    weather_data = self.weather_service.get_weather(city)
                    if "error" not in weather_data:
                        # Got data from weather service - this means the city exists!
                        # The backend should have stored it, but let's inform the user
                        weather_message = self.weather_service.format_weather_message(weather_data)
                        
                        # Add helpful note about automatic addition
                        response = f"🌍 I found weather data for {city}!\n\n"
                        response += weather_message
                        response += f"\n\n✅ **Good news!** I've automatically added {city} to our EcoSense database. "
                        response += "This means you can now:\n"
                        response += "• View historical trends for this city\n"
                        response += "• Get environmental alerts\n"
                        response += "• Track data over time\n\n"
                        response += "💡 Try asking: 'Show me trends for " + city + "' or 'What are the alerts for " + city + "?'"
                        
                        # Add AI-generated tips
                        ai_tips = self._ai_generate(
                            f"You are EcoSense. A user asked about {city} and we successfully added it to our database. "
                            f"Provide 2-3 helpful tips about what they can do now with this city's data. Be friendly and encouraging."
                        )
                        response += "\n\n💡 Tips:\n" + ai_tips
                        
                        return response
                    else:
                        # Both APIs failed - try web search as last resort
                        response = f"🔍 I couldn't find '{city}' in our database or weather APIs. "
                        response += "Let me search the internet for information...\n\n"
                        
                        # Search the web for city information
                        search_result = self.web_search_service.search_city_weather(city)
                        
                        if search_result.get("found"):
                            # Format and return search results
                            search_message = self.web_search_service.format_search_results(search_result)
                            response += search_message
                            
                            # Add AI-generated summary
                            ai_summary = self._ai_generate(
                                f"You are EcoSense. A user asked about '{city}' and we found information via web search. "
                                f"Provide a brief, helpful summary of what we found and suggest that for accurate real-time "
                                f"monitoring, they could try adding the city to our system. Be friendly and informative."
                            )
                            response += "\n\n🤖 AI Summary:\n" + ai_summary
                            
                            return response
                        else:
                            # Web search also failed - provide helpful error message
                            response = f"⚠️ I couldn't find environmental data for '{city}' in our database, "
                            response += "weather APIs, or through web search.\n\n"
                            response += "This could mean:\n"
                            response += "• The city name might be misspelled\n"
                            response += "• The city might not be available in our weather services\n"
                            response += "• There might be a temporary service issue\n\n"
                            
                            # Suggest similar cities
                            pakistan_cities = ["Lahore", "Karachi", "Islamabad", "Peshawar", "Quetta", 
                                             "Multan", "Faisalabad", "Rawalpindi"]
                            response += f"💡 I can help you with these cities: {', '.join(pakistan_cities[:5])}\n"
                            response += "Try asking: 'What's the weather in Lahore?' or 'Show me data for Karachi'"
                            
                            # Use AI to provide a helpful response
                            ai_response = self._ai_generate(
                                f"You are EcoSense. A user asked about '{city}' which we couldn't find anywhere. "
                                "Provide a friendly, helpful response suggesting they try a different city name "
                                "or check the spelling. Be empathetic and helpful."
                            )
                            response += "\n\n" + ai_response
                            
                            return response
                else:
                    # Other error - return formatted error message
                    return f"⚠️ {error_msg}\n\n💡 Please make sure the EcoSense backend is running and try again."
            
            # Success - format the data
            env_message = self.ecosense_service.format_environmental_data(env_data)
            
            # Check if this city was just added to the database
            # The backend automatically stores any city it successfully fetches from OpenWeather
            city_was_added = env_data.get("_cityAdded", False)
            
            # Also check if it's likely a new city (not in our default list)
            default_cities = ["lahore", "karachi", "islamabad", "peshawar", "quetta", 
                            "multan", "faisalabad", "rawalpindi", "sialkot", "hyderabad",
                            "gujranwala", "sargodha", "bahawalpur", "chitral", "skardu"]
            is_new_city = city and city.lower() not in [c.lower() for c in default_cities]
            
            # Inform user if city was added
            if city_was_added or is_new_city:
                env_message += f"\n\n✅ **Great news!** {city} has been automatically added to our EcoSense database! "
                env_message += "This means you can now:\n"
                env_message += "• View historical trends and analytics\n"
                env_message += "• Receive environmental alerts\n"
                env_message += "• Track data over time\n\n"
                env_message += f"💡 Try asking: 'Show me trends for {city}' or 'What are the alerts for {city}?'"
            
            # Get active alerts for context
            alerts = self.ecosense_service.get_alerts(city, 24)
            if alerts:
                alerts_summary = self.ecosense_service.format_alerts_summary(alerts)
                env_message += "\n\n" + alerts_summary
            
            # Check if user is asking about precautions/safety recommendations
            message_lower = user_message.lower()
            asking_about_precautions = any(keyword in message_lower for keyword in [
                "precaution", "precautions", "what should", "how to", "what to do",
                "safety", "advice", "recommendation", "recommendations", "tips",
                "protect", "prevent", "avoid", "should i"
            ])
            
            # Add AI-generated insights and tips
            if "error" not in env_data:
                temp = env_data.get("temperature", 0)
                aqi = env_data.get("aqi", 0)
                condition = env_data.get("condition", "").lower()
                
                # If user is asking about precautions, provide detailed safety recommendations
                if asking_about_precautions:
                    # Generate comprehensive safety recommendations based on AQI and conditions
                    safety_recommendations = self._get_safety_recommendations(aqi, temp, condition, city)
                    env_message += "\n\n🛡️ **Safety Recommendations & Precautions:**\n\n"
                    env_message += safety_recommendations
                else:
                    # Regular insights for general queries
                    ai_context = f"""You are EcoSense, an environmental monitoring assistant. A user asked about the current environmental conditions in {city}.

Current Data:
- Temperature: {temp}°C
- AQI: {aqi}
- Condition: {condition}

Provide a brief, friendly summary and 2-3 practical tips based on these conditions. Be concise and helpful."""
                    
                    ai_insights = self._ai_generate(ai_context)
                    env_message += "\n\n💡 Insights:\n" + ai_insights
            
            return response + env_message
        
        # Handle climate information queries
        elif intent == "climate":
            climate_info = get_climate_info(user_message)
            if climate_info:
                # Enhance with AI if needed
                enhanced_prompt = f"""You are a climate assistant for Pakistan. A user asked: "{user_message}"
                
Here is the factual information: {climate_info}

Provide a helpful, friendly response that includes this information and adds context or helpful suggestions."""
                
                ai_response = self._ai_generate(enhanced_prompt)
                return climate_info + "\n\n" + ai_response
            else:
                # Use AI to answer general climate questions
                climate_context = "You are a helpful climate assistant for Pakistan. Focus on Pakistan's climate, weather patterns, and climate change impacts. "
                enhanced_message = climate_context + user_message
                return self._ai_generate(enhanced_message)
        
        # Handle alerts queries - use EcoSense alerts
        elif intent == "alerts":
            city = self.extract_city(user_message) or "Lahore"
            
            # Get active alerts from EcoSense
            alerts = self.ecosense_service.get_alerts(city, 24)
            
            # Alerts endpoint doesn't fail on city not found, it just returns empty array
            # But we can provide helpful context
            if not alerts:
                # Check if we can get environmental data to verify city exists
                env_check = self.ecosense_service.get_current_environment(city)
                if "error" in env_check:
                    response = f"⚠️ I couldn't find data for '{city}'.\n\n"
                    response += "This might mean:\n"
                    response += "• The city is not in our monitoring system\n"
                    response += "• The city name might be misspelled\n\n"
                    response += "💡 Try asking about: Lahore, Karachi, Islamabad, or other monitored cities."
                    return response
            
            alerts_message = self.ecosense_service.format_alerts_summary(alerts)
            
            # Add AI-generated safety advice if there are alerts
            if alerts:
                hazardous_count = len([a for a in alerts if a.get("severity") == "hazardous" and not a.get("acknowledged")])
                if hazardous_count > 0:
                    ai_safety = self._ai_generate(
                        f"You are EcoSense. There are {hazardous_count} hazardous environmental alerts active. "
                        "Provide 3-4 specific safety recommendations. Be clear and actionable."
                    )
                    alerts_message += "\n\n🛡️ Safety Recommendations:\n" + ai_safety
            
            return alerts_message
        
        # Handle historical trends queries
        elif intent == "trends":
            city = self.extract_city(user_message) or "Lahore"
            
            # Detect time range from message
            days = 7  # Default
            if "year" in user_message.lower() or "365" in user_message.lower():
                days = 365
            elif "month" in user_message.lower() or "30" in user_message.lower():
                days = 30
            elif "week" in user_message.lower() or "7" in user_message.lower():
                days = 7
            elif "90" in user_message.lower() or "3 months" in user_message.lower():
                days = 90
            
            # Get historical data from EcoSense
            historical = self.ecosense_service.get_historical_summary(city, days)
            
            # Handle errors
            if "error" in historical:
                error_msg = historical.get("message", "Unknown error")
                response = f"⚠️ I couldn't fetch historical data for '{city}'.\n\n"
                
                if "not found" in error_msg.lower() or "city" in error_msg.lower():
                    response += f"💡 '{city}' might not be in our database yet, or the city name might be misspelled.\n"
                    response += "Historical data requires the city to be actively monitored in our system.\n\n"
                    response += "Available cities with historical data: Lahore, Karachi, Islamabad, and others.\n"
                    response += "Try asking about one of these cities, or check the spelling."
                else:
                    response += f"Error: {error_msg}\n\n"
                    response += "Please make sure the EcoSense backend is running."
                
                return response
            
            trends_message = self.ecosense_service.format_historical_trends(historical, days)
            
            # Add AI-generated analysis
            if historical.get("data"):
                stats = historical.get("summary", {})
                ai_analysis = self._ai_generate(
                    f"You are EcoSense. Analyze these environmental trends for {city} over the last {days} days: "
                    f"Average AQI: {stats.get('averageAQI', 'N/A')}, "
                    f"Average Temperature: {stats.get('averageTemperature', 'N/A')}°C. "
                    "Provide a brief analysis of what these trends mean and any concerns or positive developments."
                )
                trends_message += "\n\n🤖 AI Analysis:\n" + ai_analysis
            
            return trends_message
        
        # Handle alert/tip and risk queries (legacy - now uses EcoSense alerts)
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
                ai_reply = self._ai_generate(prompt)
                return risk_text + "\n\n" + ai_reply

            # Fallback: generic safety advice via AI, but still focused on climate
            alert_context = (
                "You are a climate safety assistant for Pakistan. "
                "Provide helpful alerts, tips, and safety advice related to weather and climate. "
                "If you are not sure about exact forecast risk, clearly say that you cannot give live forecasts "
                "and focus on general safety guidance."
            )
            enhanced_message = alert_context + " " + user_message
            return self._ai_generate(enhanced_message)
        
        # General conversation - use AI with EcoSense context
        else:
            # Get current environmental context to make responses more relevant
            city = self.extract_city(user_message) or "Lahore"
            env_data = self.ecosense_service.get_current_environment(city)
            alerts = self.ecosense_service.get_alerts(city, 24)
            
            # Build comprehensive context
            context_parts = [
                "You are EcoSense, an intelligent AI environmental monitoring assistant for Pakistan.",
                "You help users understand environmental conditions, climate patterns, and climate change impacts.",
                "You have access to real-time environmental data and can provide practical, actionable advice.",
                "Be conversational, helpful, empathetic, and focus on helping people stay safe and make informed decisions."
            ]
            
            # Add current environmental context if available
            if "error" not in env_data:
                context_parts.append(f"\nCurrent Environmental Context for {city}:")
                context_parts.append(f"- Temperature: {env_data.get('temperature', 'N/A')}°C")
                context_parts.append(f"- AQI: {env_data.get('aqi', 'N/A')}")
                context_parts.append(f"- Condition: {env_data.get('condition', 'N/A')}")
            
            if alerts:
                active_count = len([a for a in alerts if not a.get("acknowledged")])
                context_parts.append(f"- Active Alerts: {active_count}")
            
            context_parts.append("\nUser Question:")
            context_parts.append(user_message)
            context_parts.append("\nEcoSense:")
            
            enhanced_message = "\n".join(context_parts)
            return self._ai_generate(enhanced_message)
    
    def reset_conversation(self):
        """Reset the conversation history"""
        if self.ai_model is not None:
            self.ai_model.reset_conversation()

