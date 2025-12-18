"""
AI Response Generator Module
Generates human-readable responses from structured EcoSense data.
Uses predefined response style rules and safety guidelines.
"""

from typing import Dict, Any, Optional
from intent_analyzer import Intent

class AIResponseGenerator:
    """
    Generates AI responses based on structured context data.
    Ensures responses are explainable, safe, and based on real data.
    Uses template-based responses to avoid heavy ML model dependencies.
    """
    
    def __init__(self):
        """Initialize the AI response generator"""
        # Lazy load the AI model only if needed (disabled by default for memory)
        self._ai_model = None
    
    @property
    def ai_model(self):
        """Lazy load AI model only when explicitly needed"""
        if self._ai_model is None:
            try:
                from model import ChatModel
                self._ai_model = ChatModel()
            except Exception as e:
                print(f"Warning: Could not load AI model: {e}")
                self._ai_model = None
        return self._ai_model
    
    def generate_response(self, intent: Intent, context: Dict[str, Any]) -> str:
        """
        Generate response based on intent and context.
        
        Args:
            intent: Detected intent
            context: Structured context data from ContextBuilder
            
        Returns:
            Human-readable response string
        """
        # Route to specific response generator based on intent
        if intent == Intent.GET_CURRENT_AQI:
            return self._generate_aqi_response(context)
        elif intent == Intent.GET_CURRENT_WEATHER:
            return self._generate_weather_response(context)
        elif intent == Intent.EXPLAIN_ALERT:
            return self._generate_alert_explanation(context)
        elif intent == Intent.COMPARE_HISTORY:
            return self._generate_comparison_response(context)
        elif intent == Intent.GET_TRENDS:
            return self._generate_trends_response(context)
        elif intent == Intent.GET_SAFETY_RECOMMENDATIONS:
            return self._generate_safety_response(context)
        elif intent == Intent.GENERAL_INFO:
            return self._generate_general_response(context)
        else:
            return self._generate_fallback_response(context)
    
    def _generate_aqi_response(self, context: Dict[str, Any]) -> str:
        """Generate response for current AQI query"""
        city = context.get("city", "Lahore")
        current_data = context.get("current_data")
        
        if not current_data:
            return f"I couldn't retrieve current air quality data for {city}. Please try again later."
        
        aqi = current_data.get("aqi", 0)
        aqi_status = self._get_aqi_status(aqi)
        
        # Build structured prompt for AI
        prompt = f"""You are EcoSense, an environmental monitoring assistant. Explain the AQI value of {aqi} in simple terms.

Current data for {city}:
- AQI: {aqi} ({aqi_status})
- Temperature: {current_data.get('temperature', 'N/A')}°C
- Humidity: {current_data.get('humidity', 'N/A')}%

Guidelines:
- Explain what this AQI level means in simple, clear language
- Avoid medical advice
- Be factual and helpful
- Keep response to 2-3 sentences
- Use friendly, conversational tone

Response:"""
        
        ai_response = self.ai_model.generate_reply(prompt)
        
        # Format response
        response = f"**Current Air Quality in {city}:**\n\n"
        response += f"**AQI: {aqi}** ({aqi_status})\n\n"
        response += ai_response
        # Suggest dashboard links
        response += f"\n\n📊 For detailed charts, open the History page at `/history?city={city}&range=30d`."
        response += f"\n🚨 To review alerts, see `/alerts?city={city}`."
        return response
    
    def _generate_weather_response(self, context: Dict[str, Any]) -> str:
        """Generate response for current weather query"""
        city = context.get("city", "Lahore")
        current_data = context.get("current_data")
        
        if not current_data:
            return f"I couldn't retrieve current weather data for {city}. Please try again later."
        
        prompt = f"""You are EcoSense. Provide a brief, friendly summary of current weather conditions in {city}.

Data:
- Temperature: {current_data.get('temperature', 'N/A')}°C
- Humidity: {current_data.get('humidity', 'N/A')}%
- Condition: {current_data.get('condition', 'N/A')}
- Wind Speed: {current_data.get('windSpeed', 'N/A')} m/s

Keep it to 2-3 sentences, be conversational and helpful."""
        
        ai_response = self.ai_model.generate_reply(prompt)
        ai_response += f"\n\n📊 For full environmental details, open `/history?city={city}&range=7d`."
        return ai_response
    
    def _generate_alert_explanation(self, context: Dict[str, Any]) -> str:
        """Generate response for alert explanation"""
        city = context.get("city", "Lahore")
        alerts = context.get("active_alerts", [])
        current_data = context.get("current_data", {})
        
        if not alerts:
            return f"There are currently no active alerts for {city}."
        
        # Get the most recent alert
        latest_alert = alerts[0] if alerts else None
        
        if not latest_alert:
            return f"No alerts found for {city}."
        
        prompt = f"""You are EcoSense. Explain why an alert was triggered for {city}.

Alert Details:
- Type: {latest_alert.get('alertType', 'N/A')}
- Severity: {latest_alert.get('severity', 'N/A')}
- Message: {latest_alert.get('message', 'N/A')}
- Value: {latest_alert.get('value', 'N/A')}
- Threshold: {latest_alert.get('threshold', 'N/A')}

Current Conditions:
- AQI: {current_data.get('aqi', 'N/A')}
- Temperature: {current_data.get('temperature', 'N/A')}°C

Guidelines:
- Explain what caused the alert in simple terms
- Avoid medical advice
- Be factual and clear
- Keep to 3-4 sentences"""
        
        ai_response = self.ai_model.generate_reply(prompt)
        
        response = f"**Alert Explanation for {city}:**\n\n"
        response += f"**Alert:** {latest_alert.get('message', 'N/A')}\n"
        response += f"**Severity:** {latest_alert.get('severity', 'N/A')}\n\n"
        response += ai_response
        response += f"\n\n🚨 You can review all alerts visually at `/alerts?city={city}`."
        return response
    
    def _generate_comparison_response(self, context: Dict[str, Any]) -> str:
        """Generate response for historical comparison"""
        city = context.get("city", "Lahore")
        current_data = context.get("current_data", {})
        yesterday_data = context.get("yesterday_data", {})
        historical_data = context.get("historical_data", {})
        
        if not current_data or not yesterday_data:
            return f"I couldn't retrieve comparison data for {city}. Please try again later."
        
        current_aqi = current_data.get("aqi", 0)
        yesterday_aqi = yesterday_data.get("average_aqi", 0)
        
        if yesterday_aqi:
            comparison = "improved" if current_aqi < yesterday_aqi else "worsened" if current_aqi > yesterday_aqi else "similar"
        else:
            comparison = "unavailable"
        
        prompt = f"""You are EcoSense. Compare air quality between today and yesterday for {city}.

Today's AQI: {current_aqi}
Yesterday's Average AQI: {yesterday_aqi}
Comparison: {comparison}

Provide a brief, factual comparison in 2-3 sentences. Be clear and helpful."""
        
        ai_response = self.ai_model.generate_reply(prompt)
        
        response = f"**Air Quality Comparison for {city}:**\n\n"
        response += f"**Today:** AQI {current_aqi}\n"
        response += f"**Yesterday:** Average AQI {yesterday_aqi}\n\n"
        response += ai_response
        
        return response
    
    def _generate_trends_response(self, context: Dict[str, Any]) -> str:
        """Generate response for trends query"""
        city = context.get("city", "Lahore")
        historical_data = context.get("historical_data", {})
        
        if not historical_data:
            return f"I couldn't retrieve historical trends for {city}. Please try again later."
        
        summary = historical_data.get("summary", {})
        days = historical_data.get("days", 7)
        
        prompt = f"""You are EcoSense. Analyze environmental trends for {city} over the last {days} days.

Summary:
- Average AQI: {summary.get('averageAQI', 'N/A')}
- Average Temperature: {summary.get('averageTemperature', 'N/A')}°C
- Average Humidity: {summary.get('averageHumidity', 'N/A')}%

Provide a brief analysis of these trends in 3-4 sentences. Be factual and helpful."""
        
        ai_response = self.ai_model.generate_reply(prompt)
        
        response = f"**Environmental Trends for {city} (Last {days} days):**\n\n"
        response += f"**Average AQI:** {summary.get('averageAQI', 'N/A')}\n"
        response += f"**Average Temperature:** {summary.get('averageTemperature', 'N/A')}°C\n"
        response += f"**Average Humidity:** {summary.get('averageHumidity', 'N/A')}%\n\n"
        response += ai_response
        response += f"\n\n📊 For interactive charts, open `/history?city={city}&range={days}d` in the dashboard."
        return response
    
    def _generate_safety_response(self, context: Dict[str, Any]) -> str:
        """Generate response for safety recommendations"""
        city = context.get("city", "Lahore")
        current_data = context.get("current_data", {})
        aqi = current_data.get("aqi", 0)
        temp = current_data.get("temperature", 0)
        condition = current_data.get("condition", "")
        
        # Generate safety recommendations based on AQI
        recommendations = []
        
        if aqi >= 300:  # Hazardous
            recommendations.append("🚨 **HAZARDOUS AIR QUALITY (AQI 300+)**")
            recommendations.append("• **Stay indoors** - Avoid all outdoor activities")
            recommendations.append("• **Use N95 or better masks** if you must go outside")
            recommendations.append("• **Close all windows and doors** - Use air purifiers if available")
            recommendations.append("• **Postpone outdoor exercise** - Move workouts indoors")
            recommendations.append("• **Protect vulnerable groups** - Children, elderly, and those with respiratory conditions should stay inside")
        elif aqi >= 200:  # Very Unhealthy
            recommendations.append("⚠️ **VERY UNHEALTHY AIR QUALITY (AQI 200-299)**")
            recommendations.append("• **Limit outdoor activities** - Stay inside as much as possible")
            recommendations.append("• **Wear masks** when going outside (N95 recommended)")
            recommendations.append("• **Keep windows closed** - Use air purifiers")
            recommendations.append("• **Avoid strenuous activities** outdoors")
            recommendations.append("• **Sensitive groups** should stay indoors")
        elif aqi >= 150:  # Unhealthy for Sensitive Groups
            recommendations.append("⚠️ **UNHEALTHY FOR SENSITIVE GROUPS (AQI 150-199)**")
            recommendations.append("• **Sensitive individuals** should reduce outdoor activities")
            recommendations.append("• **Consider wearing masks** during extended outdoor exposure")
            recommendations.append("• **Keep windows closed** during peak pollution hours")
        elif aqi >= 100:  # Moderate
            recommendations.append("✅ **MODERATE AIR QUALITY (AQI 100-149)**")
            recommendations.append("• **Generally safe** for most people")
            recommendations.append("• **Sensitive individuals** may experience minor symptoms")
        else:  # Good
            recommendations.append("✅ **GOOD AIR QUALITY (AQI < 100)**")
            recommendations.append("• **Safe for everyone** - Normal outdoor activities are fine")
        
        # Add temperature-based tips
        if temp >= 40:
            recommendations.append("\n🌡️ **EXTREME HEAT PRECAUTIONS:**")
            recommendations.append("• **Stay hydrated** - Drink water frequently")
            recommendations.append("• **Avoid peak sun hours** (11 AM - 4 PM)")
            recommendations.append("• **Wear light, loose clothing** and a hat")
        
        prompt = f"""You are EcoSense. Provide 2-3 additional practical safety tips for {city} with AQI {aqi} and temperature {temp}°C. Be concise and actionable."""
        ai_tips = self.ai_model.generate_reply(prompt)
        
        tail = f"**Safety Recommendations for {city}:**\n\n" + "\n".join(recommendations) + "\n\n💡 **Additional Tips:**\n" + ai_tips
        tail += f"\n\n📊 You can also monitor conditions visually at `/` (dashboard) and `/alerts?city={city}`."
        return tail
    
    def _generate_general_response(self, context: Dict[str, Any]) -> str:
        """Generate response for general info queries"""
        prompt = f"""You are EcoSense, an environmental monitoring assistant for Pakistan. 
Answer the user's question about climate, weather, or environmental conditions.

Be helpful, factual, and friendly. Keep response to 3-4 sentences."""
        
        return self.ai_model.generate_reply(prompt)
    
    def _generate_fallback_response(self, context: Dict[str, Any]) -> str:
        """Generate fallback response for unknown intents"""
        return "I'm here to help with environmental data, air quality, weather conditions, and safety recommendations. Could you rephrase your question?"
    
    def _get_aqi_status(self, aqi: int) -> str:
        """Get AQI status description"""
        if aqi <= 50:
            return "Good"
        elif aqi <= 100:
            return "Moderate"
        elif aqi <= 150:
            return "Unhealthy for Sensitive Groups"
        elif aqi <= 200:
            return "Unhealthy"
        elif aqi <= 300:
            return "Very Unhealthy"
        else:
            return "Hazardous"

