"""
Intent Analyzer Module
Detects what the user wants from their message.
Core component of the EcoSense chatbot architecture.
"""

import re
from typing import Optional, Dict, Any
from enum import Enum

class Intent(Enum):
    """Defined intents for the EcoSense chatbot"""
    GET_CURRENT_AQI = "get_current_aqi"
    GET_CURRENT_WEATHER = "get_current_weather"
    EXPLAIN_ALERT = "explain_alert"
    COMPARE_HISTORY = "compare_history"
    GET_TRENDS = "get_trends"
    GET_SAFETY_RECOMMENDATIONS = "get_safety_recommendations"
    GENERAL_INFO = "general_info"
    UNKNOWN = "unknown"

class IntentAnalyzer:
    """
    Analyzes user messages to determine intent.
    Returns structured intent with confidence and extracted entities.
    """
    
    def __init__(self):
        """Initialize the intent analyzer"""
        # Intent patterns
        self.intent_patterns = {
            Intent.GET_CURRENT_AQI: [
                r"current\s+aqi",
                r"aqi\s+now",
                r"air\s+quality\s+(?:now|today|current)",
                r"what.*aqi",
                r"is.*air.*safe",
                r"how.*air.*quality"
            ],
            Intent.GET_CURRENT_WEATHER: [
                r"current\s+weather",
                r"temperature\s+now",
                r"weather\s+today",
                r"what.*temperature",
                r"how.*hot",
                r"how.*cold",
                r"humidity\s+now"
            ],
            Intent.EXPLAIN_ALERT: [
                r"why.*alert",
                r"explain.*alert",
                r"what.*alert",
                r"alert.*mean",
                r"why.*warning",
                r"what.*warning"
            ],
            Intent.COMPARE_HISTORY: [
                r"compare.*yesterday",
                r"was.*worse.*yesterday",
                r"better.*than.*yesterday",
                r"compare.*last\s+week",
                r"how.*compare",
                r"difference.*yesterday"
            ],
            Intent.GET_TRENDS: [
                r"trend",
                r"history",
                r"historical",
                r"over\s+time",
                r"last\s+\d+\s+days",
                r"average.*week",
                r"pattern"
            ],
            Intent.GET_SAFETY_RECOMMENDATIONS: [
                r"precaution",
                r"safety",
                r"what\s+should\s+i\s+do",
                r"how\s+to\s+protect",
                r"recommendation",
                r"advice",
                r"what\s+to\s+avoid",
                r"should\s+i"
            ],
            Intent.GENERAL_INFO: [
                r"what\s+is",
                r"tell\s+me\s+about",
                r"explain",
                r"information\s+about",
                r"climate",
                r"weather\s+pattern"
            ]
        }
    
    def analyze(self, message: str) -> Dict[str, Any]:
        """
        Analyze user message and return intent with metadata.
        
        Args:
            message: User's message
            
        Returns:
            Dictionary containing:
            - intent: Intent enum value
            - confidence: Confidence score (0.0 to 1.0)
            - entities: Extracted entities (city, time_range, etc.)
            - raw_message: Original message
        """
        message_lower = message.lower().strip()
        
        # Extract entities first
        entities = self._extract_entities(message_lower)
        
        # Score each intent
        intent_scores = {}
        for intent, patterns in self.intent_patterns.items():
            score = 0.0
            matches = 0
            
            for pattern in patterns:
                if re.search(pattern, message_lower, re.IGNORECASE):
                    matches += 1
                    score += 1.0 / len(patterns)  # Weight by pattern count
            
            # Normalize score
            if matches > 0:
                score = min(1.0, score * (matches / len(patterns)))
            
            intent_scores[intent] = score
        
        # Get highest scoring intent
        best_intent = max(intent_scores.items(), key=lambda x: x[1])
        
        # If no clear intent, check for general patterns
        if best_intent[1] < 0.3:
            # Check if it's a general question
            if any(word in message_lower for word in ["what", "how", "why", "tell", "explain"]):
                best_intent = (Intent.GENERAL_INFO, 0.5)
            else:
                best_intent = (Intent.UNKNOWN, 0.1)
        
        return {
            "intent": best_intent[0],
            "confidence": best_intent[1],
            "entities": entities,
            "raw_message": message
        }
    
    def _extract_entities(self, message: str) -> Dict[str, Any]:
        """
        Extract entities from message (city, time range, etc.)
        
        Args:
            message: Lowercase message
            
        Returns:
            Dictionary of extracted entities
        """
        entities = {}
        
        # Extract city
        pakistan_cities = {
            "karachi", "lahore", "islamabad", "peshawar", "quetta",
            "multan", "faisalabad", "rawalpindi", "sialkot", "hyderabad",
            "gujranwala", "sargodha", "bahawalpur", "chitral", "skardu",
            "murree", "gilgit", "hunza", "naran", "kaghan"
        }
        
        for city in pakistan_cities:
            if city in message:
                entities["city"] = city.capitalize()
                break
        
        # Default city if not found
        if "city" not in entities:
            entities["city"] = "Lahore"  # Default
        
        # Extract time range
        if re.search(r"yesterday", message):
            entities["time_range"] = "yesterday"
        elif re.search(r"last\s+week|past\s+week", message):
            entities["time_range"] = "7d"
        elif re.search(r"last\s+month|past\s+month", message):
            entities["time_range"] = "30d"
        elif re.search(r"last\s+year|past\s+year", message):
            entities["time_range"] = "365d"
        elif re.search(r"last\s+(\d+)\s+days?", message):
            match = re.search(r"last\s+(\d+)\s+days?", message)
            if match:
                entities["time_range"] = f"{match.group(1)}d"
        
        # Extract comparison target
        if re.search(r"compare|vs|versus|difference", message):
            entities["compare"] = True
        
        return entities

