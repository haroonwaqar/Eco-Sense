"""
Context Builder Module
Gathers real EcoSense data from database before sending to AI.
Core component that ensures chatbot answers based on real data, not guesses.
"""

from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from ecosense_service import EcoSenseService

class ContextBuilder:
    """
    Builds context from EcoSense database before AI response generation.
    Reads from database (via API) to ensure consistent, real data.
    """
    
    def __init__(self):
        """Initialize the context builder with EcoSense service"""
        self.ecosense_service = EcoSenseService()
    
    def build_context(self, intent: str, entities: Dict[str, Any]) -> Dict[str, Any]:
        """
        Build context based on intent and entities.
        Reads from EcoSense database to gather real data.
        
        Args:
            intent: Detected intent
            entities: Extracted entities (city, time_range, etc.)
            
        Returns:
            Dictionary containing structured context data
        """
        city = entities.get("city", "Lahore")
        context = {
            "intent": intent,
            "city": city,
            "timestamp": datetime.now().isoformat(),
            "data_sources": []
        }
        
        # Get current environmental data
        if intent in ["get_current_aqi", "get_current_weather", "get_safety_recommendations", "explain_alert"]:
            current_data = self.ecosense_service.get_current_environment(city)
            if "error" not in current_data:
                context["current_data"] = {
                    "aqi": current_data.get("aqi"),
                    "temperature": current_data.get("temperature"),
                    "humidity": current_data.get("humidity"),
                    "condition": current_data.get("condition"),
                    "pressure": current_data.get("pressure"),
                    "windSpeed": current_data.get("windSpeed"),
                    "timestamp": current_data.get("timestamp")
                }
                context["data_sources"].append("current_environmental_data")
            else:
                context["current_data"] = None
                context["errors"] = context.get("errors", [])
                context["errors"].append(f"Could not fetch current data: {current_data.get('message')}")
        
        # Get active alerts
        if intent in ["explain_alert", "get_safety_recommendations", "get_current_aqi"]:
            alerts = self.ecosense_service.get_alerts(city, hours=24)
            if alerts:
                context["active_alerts"] = alerts
                context["data_sources"].append("active_alerts")
            else:
                context["active_alerts"] = []
        
        # Get historical data for comparison
        if intent in ["compare_history", "get_trends"]:
            time_range = entities.get("time_range", "7d")
            days = self._parse_time_range(time_range)
            
            historical = self.ecosense_service.get_historical_summary(city, days)
            if "error" not in historical and historical.get("data"):
                context["historical_data"] = {
                    "summary": historical.get("summary", {}),
                    "days": days,
                    "data_points": len(historical.get("data", []))
                }
                context["data_sources"].append("historical_data")
            else:
                context["historical_data"] = None
                context["errors"] = context.get("errors", [])
                context["errors"].append("Could not fetch historical data")
        
        # Get yesterday's data for comparison
        if intent == "compare_history" and entities.get("time_range") == "yesterday":
            yesterday_data = self.ecosense_service.get_historical_summary(city, 2)
            if "error" not in yesterday_data and yesterday_data.get("data"):
                # Extract yesterday's average
                context["yesterday_data"] = {
                    "average_aqi": yesterday_data.get("summary", {}).get("averageAQI"),
                    "average_temperature": yesterday_data.get("summary", {}).get("averageTemperature")
                }
                context["data_sources"].append("yesterday_data")

        # Compute risk score when we have current data (and optionally alerts)
        if context.get("current_data"):
            risk = self.ecosense_service.compute_risk_score(
                context.get("current_data"),
                context.get("active_alerts")
            )
            context["risk"] = risk

        return context
    
    def _parse_time_range(self, time_range: str) -> int:
        """
        Parse time range string to number of days.
        
        Args:
            time_range: Time range string (e.g., "7d", "30d", "yesterday")
            
        Returns:
            Number of days
        """
        if time_range == "yesterday":
            return 2
        elif time_range.endswith("d"):
            try:
                return int(time_range[:-1])
            except ValueError:
                return 7
        else:
            return 7  # Default to 7 days

