"""
Climate Knowledge Base for Pakistan
Contains structured information about Pakistan's climate, weather patterns, and climate change impacts.
"""

# Pakistan Climate Knowledge Base
PAKISTAN_CLIMATE_KNOWLEDGE = {
    "seasons": {
        "winter": {
            "months": ["December", "January", "February"],
            "description": "Winter in Pakistan is generally mild in the south and cold in the north. "
                         "Temperatures range from 5-20°C in most areas. Northern regions experience snowfall.",
            "cities": {
                "Karachi": "Mild winters, 15-25°C, dry and pleasant",
                "Lahore": "Cool winters, 5-20°C, occasional fog",
                "Islamabad": "Cold winters, 2-18°C, occasional frost",
                "Peshawar": "Cold winters, 4-19°C",
                "Quetta": "Very cold winters, -2 to 12°C, snowfall possible"
            }
        },
        "spring": {
            "months": ["March", "April", "May"],
            "description": "Spring brings pleasant weather. March-April are ideal months with temperatures 15-30°C. "
                         "May marks the beginning of pre-monsoon heat.",
            "cities": {
                "Karachi": "Pleasant, 20-30°C, low humidity",
                "Lahore": "Warm, 15-30°C, increasing heat",
                "Islamabad": "Mild to warm, 10-28°C",
                "Peshawar": "Warm, 12-30°C",
                "Quetta": "Cool to mild, 5-25°C"
            }
        },
        "summer": {
            "months": ["June", "July", "August"],
            "description": "Summer is hot and dry in most areas, with monsoon rains starting in July. "
                         "Temperatures can reach 40-50°C in southern plains. Monsoon brings relief but also flooding risks.",
            "cities": {
                "Karachi": "Hot and humid, 28-35°C, monsoon rains in July-August",
                "Lahore": "Very hot, 30-45°C, monsoon rains bring relief",
                "Islamabad": "Hot, 25-40°C, monsoon season",
                "Peshawar": "Hot, 28-42°C",
                "Quetta": "Warm, 15-30°C, relatively cooler"
            }
        },
        "autumn": {
            "months": ["September", "October", "November"],
            "description": "Autumn sees the end of monsoon and transition to cooler weather. "
                         "October-November are pleasant with temperatures 15-30°C.",
            "cities": {
                "Karachi": "Pleasant, 25-32°C, decreasing humidity",
                "Lahore": "Moderate, 15-30°C, post-monsoon",
                "Islamabad": "Mild, 10-28°C, clear skies",
                "Peshawar": "Moderate, 12-28°C",
                "Quetta": "Cool, 5-22°C"
            }
        }
    },
    
    "climate_zones": {
        "coastal": {
            "cities": ["Karachi"],
            "characteristics": "Maritime climate, moderate temperatures, high humidity, monsoon influence"
        },
        "plains": {
            "cities": ["Lahore", "Faisalabad", "Multan"],
            "characteristics": "Continental climate, extreme temperatures, hot summers, cold winters"
        },
        "northern_mountains": {
            "cities": ["Gilgit", "Skardu", "Murree"],
            "characteristics": "Alpine climate, cold winters, mild summers, significant snowfall"
        },
        "plateau": {
            "cities": ["Quetta"],
            "characteristics": "Highland climate, cold winters, mild summers, low precipitation"
        }
    },
    
    "climate_change_impacts": {
        "temperature": {
            "trend": "Rising temperatures across all regions",
            "impact": "Increased heatwaves, longer summers, shorter winters",
            "action": "Plant trees, use energy-efficient cooling, stay hydrated, avoid outdoor activities during peak heat"
        },
        "precipitation": {
            "trend": "Erratic rainfall patterns - more intense but less frequent",
            "impact": "Flooding in some areas, droughts in others, water scarcity",
            "action": "Water conservation, rainwater harvesting, flood preparedness"
        },
        "glaciers": {
            "trend": "Rapid melting of glaciers in northern Pakistan",
            "impact": "Increased flood risk, long-term water scarcity, ecosystem changes",
            "action": "Support reforestation, reduce carbon footprint, advocate for climate action"
        },
        "sea_level": {
            "trend": "Rising sea levels affecting coastal areas",
            "impact": "Coastal erosion, saltwater intrusion, threat to Karachi",
            "action": "Coastal protection measures, sustainable development, mangrove restoration"
        },
        "extreme_events": {
            "trend": "More frequent and intense extreme weather events",
            "impact": "Heatwaves, floods, droughts, cyclones",
            "action": "Early warning systems, disaster preparedness, climate-resilient infrastructure"
        }
    },
    
    "major_cities": {
        "Karachi": {
            "climate": "Tropical desert climate",
            "annual_rainfall": "~200mm",
            "key_concerns": "Heatwaves, urban flooding, air pollution, water scarcity"
        },
        "Lahore": {
            "climate": "Semi-arid climate",
            "annual_rainfall": "~600mm",
            "key_concerns": "Extreme heat, smog, water pollution, urban heat island effect"
        },
        "Islamabad": {
            "climate": "Humid subtropical climate",
            "annual_rainfall": "~1200mm",
            "key_concerns": "Monsoon flooding, landslides, air quality"
        },
        "Peshawar": {
            "climate": "Hot semi-arid climate",
            "annual_rainfall": "~400mm",
            "key_concerns": "Heat stress, water scarcity, dust storms"
        },
        "Quetta": {
            "climate": "Cold semi-arid climate",
            "annual_rainfall": "~250mm",
            "key_concerns": "Water scarcity, cold waves, limited precipitation"
        },
        "Murree": {
            "climate": "Humid subtropical / mountain climate",
            "annual_rainfall": "~1800mm",
            "key_concerns": "Heavy snowfall, landslides, fog, road closures in winter"
        },
        "Gilgit": {
            "climate": "Cold desert / mountain climate",
            "annual_rainfall": "<200mm",
            "key_concerns": "Glacial lake outburst floods (GLOFs), landslides, flash floods in valleys"
        },
        "Hunza": {
            "climate": "Cold mountain climate",
            "annual_rainfall": "<200mm",
            "key_concerns": "Glacier melt, landslides, avalanches, changing snowfall patterns"
        },
        "Chitral": {
            "climate": "Cold semi-arid / mountain climate",
            "annual_rainfall": "~400mm",
            "key_concerns": "Flash floods, GLOFs, landslides, river flooding"
        }
    },
    
    "alerts_and_tips": {
        "heatwave": {
            "conditions": "Temperature above 40°C for extended periods",
            "actions": [
                "Stay indoors during peak hours (11 AM - 4 PM)",
                "Drink plenty of water",
                "Wear light-colored, loose clothing",
                "Use fans or air conditioning",
                "Check on elderly and vulnerable people"
            ]
        },
        "monsoon": {
            "conditions": "Heavy rainfall during July-September",
            "actions": [
                "Avoid unnecessary travel during heavy rain",
                "Stay away from flood-prone areas",
                "Keep emergency supplies ready",
                "Monitor weather updates",
                "Ensure proper drainage around your home"
            ]
        },
        "smog": {
            "conditions": "Poor air quality, especially in Lahore during winter",
            "actions": [
                "Wear masks when outdoors",
                "Limit outdoor activities",
                "Use air purifiers indoors",
                "Avoid burning waste",
                "Support clean energy initiatives"
            ]
        },
        "water_scarcity": {
            "conditions": "Low rainfall, drought conditions",
            "actions": [
                "Conserve water - fix leaks immediately",
                "Use water-efficient appliances",
                "Collect rainwater",
                "Practice xeriscaping (water-efficient landscaping)",
                "Support water conservation policies"
            ]
        }
    }
}

def get_climate_info(query: str) -> str:
    """
    Search the climate knowledge base for relevant information.
    
    Args:
        query: User's query (e.g., "Karachi climate", "monsoon season", "climate change")
        
    Returns:
        Relevant information from the knowledge base
    """
    query_lower = query.lower()
    response_parts = []
    
    # Check for city-specific queries
    for city, info in PAKISTAN_CLIMATE_KNOWLEDGE["major_cities"].items():
        if city.lower() in query_lower:
            response_parts.append(f"📍 {city} Climate Information:\n")
            response_parts.append(f"Climate Type: {info['climate']}\n")
            response_parts.append(f"Annual Rainfall: {info['annual_rainfall']}\n")
            response_parts.append(f"Key Concerns: {info['key_concerns']}\n")
            return "\n".join(response_parts)
    
    # Check for season queries
    for season, data in PAKISTAN_CLIMATE_KNOWLEDGE["seasons"].items():
        if season.lower() in query_lower or any(month.lower() in query_lower for month in data["months"]):
            response_parts.append(f"🍂 {season.title()} in Pakistan:\n")
            response_parts.append(f"Months: {', '.join(data['months'])}\n")
            response_parts.append(f"Description: {data['description']}\n")
            return "\n".join(response_parts)
    
    # Check for climate change queries
    if "climate change" in query_lower or "global warming" in query_lower:
        response_parts.append("🌍 Climate Change Impacts in Pakistan:\n\n")
        for impact_type, details in PAKISTAN_CLIMATE_KNOWLEDGE["climate_change_impacts"].items():
            response_parts.append(f"• {impact_type.replace('_', ' ').title()}:")
            response_parts.append(f"  Trend: {details['trend']}")
            response_parts.append(f"  Impact: {details['impact']}")
            response_parts.append(f"  Action: {details['action']}\n")
        return "\n".join(response_parts)
    
    # Check for alert/tip queries
    for alert_type, info in PAKISTAN_CLIMATE_KNOWLEDGE["alerts_and_tips"].items():
        if alert_type.lower() in query_lower:
            response_parts.append(f"⚠️ {alert_type.replace('_', ' ').title()} Alert:\n")
            response_parts.append(f"Conditions: {info['conditions']}\n")
            response_parts.append("Recommended Actions:\n")
            for action in info["actions"]:
                response_parts.append(f"  • {action}\n")
            return "\n".join(response_parts)
    
    # General Pakistan climate overview
    if "pakistan" in query_lower and "climate" in query_lower:
        return """🇵🇰 Pakistan Climate Overview:

Pakistan has diverse climate zones:
• Coastal (Karachi): Maritime, moderate temperatures
• Plains (Lahore, Multan): Continental, extreme temperatures
• Northern Mountains: Alpine, cold winters
• Plateau (Quetta): Highland, cold winters

Key Climate Concerns:
• Rising temperatures and heatwaves
• Erratic monsoon patterns
• Glacial melting in the north
• Water scarcity
• Extreme weather events

I can provide specific information about cities, seasons, climate change impacts, and safety tips. Just ask!"""
    
    return None  # No relevant information found


def get_risk_assessment(location: str, hazard: str) -> str:
    """
    Provide a qualitative risk and safety guidance for a given location and hazard type.
    This is NOT a real-time forecast, but general risk awareness based on climate patterns.
    """
    loc = location or "your area"
    hazard_lower = hazard.lower()

    header = f"⚠️ Risk overview for {hazard_lower} in {loc} (general guidance, not a live forecast):\n\n"
    body_parts = []

    # Northern mountains heuristic
    northern_places = ["Murree", "Gilgit", "Hunza", "Chitral", "Skardu", "Kaghan", "Naran"]
    is_north = any(p.lower() in loc.lower() for p in northern_places)

    if "flood" in hazard_lower:
        if is_north:
            body_parts.append(
                "• Northern Pakistan (Gilgit–Baltistan, Chitral, Hunza, Kaghan, etc.) is vulnerable to "
                "flash floods and glacial lake outburst floods (GLOFs), especially in the summer "
                "and during/after heavy rain or rapid snowmelt."
            )
        else:
            body_parts.append(
                "• Urban areas in Pakistan (e.g. Karachi, Lahore, Rawalpindi) face urban flooding risk "
                "during intense monsoon rains and poor drainage."
            )
        body_parts.append(
            "• Actual short‑term flood risk depends on current and forecast rainfall. "
            "For precise alerts, always check the Pakistan Meteorological Department (PMD) or NDMA updates."
        )
        body_parts.append(
            "• Basic safety actions:\n"
            "  - Stay away from riverbanks, nullahs and low‑lying underpasses during heavy rain.\n"
            "  - Do not drive or walk through moving flood water.\n"
            "  - Keep important documents and electronics in waterproof bags and at higher levels.\n"
            "  - Follow local authority evacuation advice immediately."
        )

    elif "hail" in hazard_lower or "hailstorm" in hazard_lower:
        body_parts.append(
            "• Hailstorms are usually short‑lived but can damage crops, vehicles and rooftops, "
            "mainly during strong convective storms in pre‑monsoon and monsoon seasons."
        )
        body_parts.append(
            "• You cannot predict an exact hailstorm with this chatbot, but you can:\n"
            "  - Follow local radar / PMD forecasts for severe thunderstorm warnings.\n"
            "  - Park vehicles under shelter when strong storms are expected.\n"
            "  - Stay indoors and away from windows during intense storms."
        )

    elif "snow" in hazard_lower or "avalanche" in hazard_lower or "landslide" in hazard_lower:
        if is_north:
            body_parts.append(
                "• Northern areas like Murree, Gilgit, Hunza and Chitral are prone to heavy snowfall, "
                "avalanches and landslides in winter and during/after strong storms."
            )
        else:
            body_parts.append(
                "• Snow‑related risks are mainly confined to northern mountains; most plains of Pakistan "
                "see little or no snow."
            )
        body_parts.append(
            "• Key safety points:\n"
            "  - Avoid unnecessary travel on mountain roads during heavy snow or rain.\n"
            "  - Do not stop or camp directly below steep, snow‑covered or rocky slopes.\n"
            "  - Check local authority and PMD advisories before travelling to hill stations."
        )

    else:
        body_parts.append(
            "• Without a dedicated forecast feed, I can’t give precise short‑term risk levels, "
            "but I can explain typical hazards for your region and how to prepare."
        )

    return header + "\n\n".join(body_parts)

