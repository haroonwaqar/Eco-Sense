"""
Web Search Service Module
Searches the internet for city information when not available in database or APIs.
Uses DuckDuckGo search (free, no API key required).
"""

import requests
from typing import Dict, Any, List, Optional
import re

class WebSearchService:
    """
    Service to search the internet for city weather and environmental information.
    Uses DuckDuckGo search API (free, no API key required).
    """
    
    def __init__(self):
        """Initialize the web search service"""
        self.search_url = "https://html.duckduckgo.com/html/"
        self.api_url = "https://api.duckduckgo.com/"
        
    def search_city_weather(self, city: str) -> Dict[str, Any]:
        """
        Search the internet for current weather information about a city.
        
        Args:
            city: Name of the city to search for
            
        Returns:
            Dictionary containing search results and extracted information
        """
        try:
            # Search for current weather information
            query = f"current weather {city} temperature humidity AQI air quality today"
            
            # Use DuckDuckGo Instant Answer API (free, no API key)
            instant_answer_url = "https://api.duckduckgo.com/"
            params = {
                "q": query,
                "format": "json",
                "no_html": "1",
                "skip_disambig": "1"
            }
            
            response = requests.get(instant_answer_url, params=params, timeout=10)
            data = response.json()
            
            # Extract information from instant answer
            result = {
                "city": city,
                "found": False,
                "information": [],
                "abstract": "",
                "source": "DuckDuckGo"
            }
            
            # Check if we got an abstract (summary)
            if data.get("AbstractText"):
                result["found"] = True
                result["abstract"] = data["AbstractText"]
                result["information"].append(data["AbstractText"])
            
            # Check for answer text
            if data.get("Answer"):
                result["found"] = True
                if data["Answer"] not in result["information"]:
                    result["information"].append(data["Answer"])
            
            # Check for related topics
            if data.get("RelatedTopics"):
                for topic in data["RelatedTopics"][:3]:  # Get first 3 results
                    if isinstance(topic, dict) and topic.get("Text"):
                        if topic["Text"] not in result["information"]:
                            result["information"].append(topic["Text"])
                        result["found"] = True
            
            # Try to extract weather data from abstract using regex
            all_text = " ".join(result["information"]) + " " + result.get("abstract", "")
            
            if all_text:
                # Extract temperature (look for patterns like "25°C", "77°F", "25 C", etc.)
                temp_patterns = [
                    r'(\d+)\s*°?\s*[CF]',
                    r'temperature[:\s]+(\d+)',
                    r'temp[:\s]+(\d+)',
                    r'(\d+)\s*degrees?\s*(?:celsius|fahrenheit|C|F)'
                ]
                for pattern in temp_patterns:
                    temp_match = re.search(pattern, all_text, re.IGNORECASE)
                    if temp_match:
                        result["temperature"] = temp_match.group(1)
                        break
                
                # Extract humidity
                humidity_patterns = [
                    r'humidity[:\s]+(\d+)%?',
                    r'(\d+)%\s*humidity'
                ]
                for pattern in humidity_patterns:
                    humidity_match = re.search(pattern, all_text, re.IGNORECASE)
                    if humidity_match:
                        result["humidity"] = humidity_match.group(1)
                        break
                
                # Extract AQI
                aqi_patterns = [
                    r'AQI[:\s]+(\d+)',
                    r'air quality[:\s]+(\d+)',
                    r'air quality index[:\s]+(\d+)'
                ]
                for pattern in aqi_patterns:
                    aqi_match = re.search(pattern, all_text, re.IGNORECASE)
                    if aqi_match:
                        result["aqi"] = aqi_match.group(1)
                        break
                
                # Extract condition (sunny, rainy, cloudy, etc.)
                conditions = ["sunny", "rainy", "cloudy", "clear", "foggy", "stormy", "snowy"]
                for condition in conditions:
                    if condition in all_text.lower():
                        result["condition"] = condition.capitalize()
                        break
            
            return result
            
        except Exception as e:
            return {
                "city": city,
                "found": False,
                "error": str(e),
                "information": []
            }
    
    def search_city_info(self, city: str) -> Dict[str, Any]:
        """
        Search for general information about a city (location, climate, etc.)
        
        Args:
            city: Name of the city
            
        Returns:
            Dictionary containing city information
        """
        try:
            query = f"{city} city location climate weather"
            
            instant_answer_url = "https://api.duckduckgo.com/"
            params = {
                "q": query,
                "format": "json",
                "no_html": "1"
            }
            
            response = requests.get(instant_answer_url, params=params, timeout=10)
            data = response.json()
            
            result = {
                "city": city,
                "found": False,
                "information": []
            }
            
            if data.get("AbstractText"):
                result["found"] = True
                result["abstract"] = data["AbstractText"]
                result["information"].append(data["AbstractText"])
            
            # Get location info if available
            if data.get("Answer"):
                result["information"].append(data["Answer"])
                result["found"] = True
            
            return result
            
        except Exception as e:
            return {
                "city": city,
                "found": False,
                "error": str(e),
                "information": []
            }
    
    def format_search_results(self, search_result: Dict[str, Any]) -> str:
        """
        Format search results into a readable message.
        
        Args:
            search_result: Dictionary containing search results
            
        Returns:
            Formatted string message
        """
        if not search_result.get("found"):
            return f"⚠️ I couldn't find specific information about {search_result['city']} online."
        
        message = f"🌐 I found some information about {search_result['city']} from web search:\n\n"
        
        if search_result.get("abstract"):
            message += f"📋 Summary:\n{search_result['abstract']}\n\n"
        
        if search_result.get("information"):
            message += "📰 Additional Information:\n"
            for i, info in enumerate(search_result["information"][:3], 1):
                # Truncate long messages
                info_text = info[:200] + "..." if len(info) > 200 else info
                message += f"{i}. {info_text}\n"
        
        # Add extracted data if available
        if search_result.get("temperature"):
            message += f"\n🌡️ Temperature: {search_result['temperature']}°C (from search results)"
        
        if search_result.get("humidity"):
            message += f"\n💧 Humidity: {search_result['humidity']}% (from search results)"
        
        if search_result.get("aqi"):
            message += f"\n🌬️ AQI: {search_result['aqi']} (from search results)"
        
        message += f"\n\n💡 Note: This information is from web search and may not be as accurate "
        message += "as real-time API data. For precise monitoring, the city should be added to our database."
        
        return message

