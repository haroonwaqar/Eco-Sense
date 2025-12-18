"""
EcoSense Service Module
Connects to the EcoSense backend API to access real environmental data, alerts, and historical trends.
"""

import os
import requests
from typing import Optional, Dict, Any, List
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

class EcoSenseService:
    """
    Service to fetch data from EcoSense backend API.
    Provides access to real-time environmental data, alerts, and historical trends.
    """
    
    def __init__(self):
        """Initialize the EcoSense service with API URL from environment"""
        # Get API URL from environment or use default
        self.api_url = os.getenv("ECOSENSE_API_URL", "http://localhost:5000")
        self.timeout = 10
        
    def get_current_environment(self, city: str = "Lahore") -> Dict[str, Any]:
        """
        Get current environmental data for a city.
        
        Args:
            city: Name of the city
            
        Returns:
            Dictionary containing environmental data or error information
        """
        try:
            response = requests.get(
                f"{self.api_url}/api/environment",
                params={"city": city},
                timeout=self.timeout
            )
            response.raise_for_status()
            data = response.json()
            
            if data.get("success") and data.get("data"):
                result = data["data"]
                # Add metadata about whether city was added to database
                if data.get("cityAdded"):
                    result["_cityAdded"] = True
                return result
            else:
                return {
                    "error": "No data available",
                    "message": data.get("error", "Failed to fetch environmental data")
                }
        except requests.exceptions.RequestException as e:
            return {
                "error": "API request failed",
                "message": f"Could not connect to EcoSense API: {str(e)}"
            }
        except Exception as e:
            return {
                "error": "Error processing data",
                "message": str(e)
            }
    
    def get_alerts(self, city: str = "Lahore", hours: int = 24) -> List[Dict[str, Any]]:
        """
        Get active alerts for a city.
        
        Args:
            city: Name of the city
            hours: Number of hours of history to retrieve
            
        Returns:
            List of alert dictionaries
        """
        try:
            response = requests.get(
                f"{self.api_url}/api/alerts",
                params={"city": city, "hours": hours},
                timeout=self.timeout
            )
            response.raise_for_status()
            data = response.json()
            
            if data.get("success") and data.get("data"):
                return data["data"]
            else:
                return []
        except Exception as e:
            return []
    
    def get_historical_summary(self, city: str = "Lahore", days: int = 7) -> Dict[str, Any]:
        """
        Get historical data summary for a city.
        
        Args:
            city: Name of the city
            days: Number of days of history (7, 30, 90, 180, 365)
            
        Returns:
            Dictionary containing historical summary
        """
        try:
            range_map = {7: "7d", 30: "30d", 90: "90d", 180: "180d", 365: "365d"}
            range_str = range_map.get(days, "7d")
            
            response = requests.get(
                f"{self.api_url}/api/environment/history",
                params={"city": city, "range": range_str},
                timeout=self.timeout
            )
            response.raise_for_status()
            data = response.json()
            
            if data.get("success") and data.get("data"):
                return {
                    "data": data["data"],
                    "summary": data.get("summary", {}),
                    "total_readings": len(data["data"])
                }
            else:
                return {
                    "error": "No historical data available",
                    "message": data.get("error", "Failed to fetch historical data")
                }
        except Exception as e:
            return {
                "error": "API request failed",
                "message": str(e)
            }
    
    def compute_risk_score(self, current_data: Optional[Dict[str, Any]], alerts: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
        """
        Compute a simple numeric risk score (0-100) and level based on
        AQI, temperature and active alerts. This is meant for UX display
        (e.g. risk meters), not for official safety decisions.
        """
        if not current_data:
            return {
                "score": 0,
                "level": "unknown",
                "reasons": ["No live environmental data available"],
            }

        aqi = current_data.get("aqi") or 0
        temp = current_data.get("temperature") or 0
        has_alerts = bool(alerts)
        hazardous_alerts = [a for a in (alerts or []) if a.get("severity") == "hazardous"]
        critical_alerts = [a for a in (alerts or []) if a.get("severity") == "critical"]

        score = 0
        reasons: list[str] = []

        # AQI contribution (0–60)
        if aqi >= 300:
            score += 60
            reasons.append("AQI in hazardous range (300+)")
        elif aqi >= 200:
            score += 45
            reasons.append("AQI very unhealthy (200–299)")
        elif aqi >= 150:
            score += 35
            reasons.append("AQI unhealthy for sensitive groups (150–199)")
        elif aqi >= 100:
            score += 20
            reasons.append("AQI moderate (100–149)")
        else:
            score += 5
            reasons.append("AQI good (<100)")

        # Temperature contribution (0–20)
        if temp >= 45:
            score += 20
            reasons.append("Extreme heat (45°C+)")
        elif temp >= 40:
            score += 15
            reasons.append("Very hot (40–44°C)")
        elif temp <= 0:
            score += 10
            reasons.append("Freezing temperatures (≤0°C)")

        # Alerts contribution (0–20)
        if hazardous_alerts:
            score += 20
            reasons.append("Active hazardous alerts in effect")
        elif critical_alerts:
            score += 12
            reasons.append("Active critical alerts in effect")
        elif has_alerts:
            score += 5
            reasons.append("Active warnings present")

        score = max(0, min(100, score))

        if score >= 75:
            level = "extreme"
        elif score >= 50:
            level = "high"
        elif score >= 25:
            level = "medium"
        else:
            level = "low"

        return {
            "score": score,
            "level": level,
            "reasons": reasons,
        }
    
    def format_environmental_data(self, data: Dict[str, Any]) -> str:
        """
        Format environmental data into a readable message.
        
        Args:
            data: Environmental data dictionary
            
        Returns:
            Formatted string message
        """
        if "error" in data:
            error_msg = data.get('message', 'Unable to fetch data')
            # Don't format here - let the assistant handle it with fallback
            return f"ERROR: {error_msg}"
        
        city = data.get("city", "Unknown")
        temp = data.get("temperature", 0)
        aqi = data.get("aqi", 0)
        humidity = data.get("humidity", 0)
        condition = data.get("condition", "Unknown")
        
        # Determine AQI status
        if aqi <= 50:
            aqi_status = "Good"
            aqi_emoji = "✅"
        elif aqi <= 100:
            aqi_status = "Moderate"
            aqi_emoji = "⚠️"
        elif aqi <= 150:
            aqi_status = "Unhealthy for Sensitive Groups"
            aqi_emoji = "🔶"
        elif aqi <= 200:
            aqi_status = "Unhealthy"
            aqi_emoji = "🔴"
        else:
            aqi_status = "Hazardous"
            aqi_emoji = "🚨"
        
        message = f"🌍 Current Environmental Status in {city}:\n\n"
        message += f"🌡️ Temperature: {temp}°C"
        if data.get("feelsLike"):
            message += f" (feels like {data.get('feelsLike')}°C)"
        message += "\n"
        
        message += f"{aqi_emoji} Air Quality Index (AQI): {aqi} - {aqi_status}\n"
        message += f"💧 Humidity: {humidity}%\n"
        message += f"☁️ Conditions: {condition}\n"
        
        if data.get("rainfall"):
            message += f"🌧️ Rainfall: {data.get('rainfall')}mm\n"
        
        if data.get("windSpeed"):
            message += f"💨 Wind Speed: {data.get('windSpeed')} m/s\n"
        
        if data.get("pressure"):
            message += f"📊 Pressure: {data.get('pressure')} hPa\n"
        
        # Add data freshness indicator
        if data.get("isStale"):
            message += "\n⚠️ Note: This data may be stale (older than 30 minutes)"
        else:
            message += "\n✅ Data is current and up-to-date"
        
        return message
    
    def format_alerts_summary(self, alerts: List[Dict[str, Any]]) -> str:
        """
        Format alerts into a readable summary.
        
        Args:
            alerts: List of alert dictionaries
            
        Returns:
            Formatted string message
        """
        if not alerts:
            return "✅ No active alerts at this time. Environmental conditions are normal."
        
        # Separate by severity
        hazardous = [a for a in alerts if a.get("severity") == "hazardous" and not a.get("acknowledged")]
        critical = [a for a in alerts if a.get("severity") == "critical" and not a.get("acknowledged")]
        warnings = [a for a in alerts if a.get("severity") == "warning" and not a.get("acknowledged")]
        
        message = f"🚨 Active Alerts ({len(alerts)} total):\n\n"
        
        if hazardous:
            message += "🚨 HAZARDOUS ALERTS:\n"
            for alert in hazardous[:3]:  # Show top 3
                message += f"  • {alert.get('message', 'Alert')}\n"
            if len(hazardous) > 3:
                message += f"  ... and {len(hazardous) - 3} more\n"
            message += "\n"
        
        if critical:
            message += "🔴 CRITICAL ALERTS:\n"
            for alert in critical[:3]:
                message += f"  • {alert.get('message', 'Alert')}\n"
            if len(critical) > 3:
                message += f"  ... and {len(critical) - 3} more\n"
            message += "\n"
        
        if warnings:
            message += "⚠️ WARNINGS:\n"
            for alert in warnings[:3]:
                message += f"  • {alert.get('message', 'Alert')}\n"
            if len(warnings) > 3:
                message += f"  ... and {len(warnings) - 3} more\n"
        
        return message
    
    def format_historical_trends(self, summary: Dict[str, Any], days: int) -> str:
        """
        Format historical data summary into insights.
        
        Args:
            summary: Historical summary dictionary
            days: Number of days analyzed
            
        Returns:
            Formatted string with trends and insights
        """
        if "error" in summary:
            return f"⚠️ {summary.get('message', 'Unable to fetch historical data')}"
        
        data = summary.get("data", [])
        stats = summary.get("summary", {})
        
        if not data:
            return f"📊 No historical data available for the last {days} days."
        
        message = f"📊 Historical Trends (Last {days} days):\n\n"
        
        if stats.get("averageAQI"):
            avg_aqi = stats["averageAQI"]
            message += f"🌬️ Average AQI: {avg_aqi}"
            if avg_aqi > 150:
                message += " (Unhealthy - Air quality has been poor)"
            elif avg_aqi > 100:
                message += " (Moderate - Some air quality concerns)"
            else:
                message += " (Good - Air quality has been acceptable)"
            message += "\n"
        
        if stats.get("averageTemperature"):
            avg_temp = stats["averageTemperature"]
            message += f"🌡️ Average Temperature: {avg_temp:.1f}°C\n"
        
        if stats.get("averageRainfall"):
            avg_rain = stats["averageRainfall"]
            if avg_rain > 0:
                message += f"🌧️ Average Rainfall: {avg_rain:.1f}mm/day\n"
            else:
                message += "☀️ No significant rainfall recorded\n"
        
        message += f"\n📈 Total Data Points: {stats.get('totalReadings', len(data))} readings"
        
        # Add trend analysis if we have enough data
        if len(data) >= 2:
            recent_aqi = [d.get("aqi", 0) for d in data[-7:] if d.get("aqi")]
            older_aqi = [d.get("aqi", 0) for d in data[:7] if d.get("aqi")]
            
            if recent_aqi and older_aqi:
                recent_avg = sum(recent_aqi) / len(recent_aqi)
                older_avg = sum(older_aqi) / len(older_aqi)
                
                if recent_avg > older_avg + 10:
                    message += "\n📈 Trend: Air quality has worsened recently"
                elif recent_avg < older_avg - 10:
                    message += "\n📉 Trend: Air quality has improved recently"
                else:
                    message += "\n➡️ Trend: Air quality has remained relatively stable"
        
        return message

