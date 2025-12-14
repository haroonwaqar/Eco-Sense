"""
Safety & Reliability Layer
Ensures chatbot never gives dangerous advice or makes predictions.
Core safety component for academic/production use.
"""

from typing import Dict, Any, List

class SafetyLayer:
    """
    Safety layer that filters and validates responses.
    Prevents dangerous advice, disaster predictions, and replaces authorities.
    """
    
    def __init__(self):
        """Initialize the safety layer"""
        # Prohibited phrases that should trigger safety warnings
        self.prohibited_phrases = [
            "evacuate immediately",
            "leave now",
            "emergency situation",
            "disaster is coming",
            "you must leave",
            "immediate danger",
            "life threatening",
            "predict",
            "will happen",
            "guaranteed",
            "certain disaster"
        ]
        
        # Phrases that require authority disclaimer
        self.authority_required_phrases = [
            "evacuate",
            "emergency",
            "disaster",
            "dangerous",
            "hazardous",
            "critical",
            "severe"
        ]
    
    def validate_response(self, response: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate response for safety compliance.
        
        Args:
            response: Generated response text
            context: Context data used to generate response
            
        Returns:
            Dictionary containing:
            - safe: Boolean indicating if response is safe
            - response: Potentially modified response
            - warnings: List of safety warnings
        """
        response_lower = response.lower()
        warnings = []
        is_safe = True
        
        # Check for prohibited phrases
        for phrase in self.prohibited_phrases:
            if phrase in response_lower:
                is_safe = False
                warnings.append(f"Prohibited phrase detected: '{phrase}'")
        
        # Check if response needs authority disclaimer
        needs_disclaimer = False
        for phrase in self.authority_required_phrases:
            if phrase in response_lower:
                needs_disclaimer = True
                break
        
        # Add safety disclaimer if needed
        if needs_disclaimer or context.get("current_data", {}).get("aqi", 0) >= 200:
            disclaimer = self._get_safety_disclaimer(context)
            if disclaimer not in response:
                response += "\n\n" + disclaimer
        
        return {
            "safe": is_safe,
            "response": response,
            "warnings": warnings
        }
    
    def _get_safety_disclaimer(self, context: Dict[str, Any]) -> str:
        """
        Get appropriate safety disclaimer based on context.
        
        Args:
            context: Context data
            
        Returns:
            Safety disclaimer string
        """
        aqi = context.get("current_data", {}).get("aqi", 0)
        
        if aqi >= 300:
            return "⚠️ **Important:** For official guidance and emergency instructions, please follow local authorities and official weather services. This information is for general awareness only."
        elif aqi >= 200:
            return "💡 **Note:** For official health and safety guidance, please consult local health authorities. This information is based on general air quality guidelines."
        else:
            return "💡 **Note:** For official guidance, please follow local authorities and official weather services."
    
    def sanitize_intent(self, intent: str, context: Dict[str, Any]) -> str:
        """
        Ensure intent doesn't request dangerous actions.
        
        Args:
            intent: Detected intent
            context: Context data
            
        Returns:
            Sanitized intent (may be modified for safety)
        """
        # Never allow emergency-related intents
        dangerous_intents = ["evacuate", "emergency_action", "disaster_prediction"]
        
        if intent in dangerous_intents:
            return "general_info"  # Fallback to safe intent
        
        return intent
    
    def add_safety_context(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Add safety-related context flags.
        
        Args:
            context: Context dictionary
            
        Returns:
            Context with safety flags added
        """
        aqi = context.get("current_data", {}).get("aqi", 0)
        
        context["safety_flags"] = {
            "high_aqi": aqi >= 200,
            "hazardous_aqi": aqi >= 300,
            "has_active_alerts": len(context.get("active_alerts", [])) > 0,
            "requires_authority_disclaimer": aqi >= 200 or len(context.get("active_alerts", [])) > 0
        }
        
        return context

