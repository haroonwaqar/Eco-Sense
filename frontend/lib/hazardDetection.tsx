'use client';

import { EnvironmentalData } from './api';
import {
  TEMPERATURE_THRESHOLDS,
  RAINFALL_THRESHOLDS,
  WIND_THRESHOLDS,
  VISIBILITY_THRESHOLDS,
  AQI_THRESHOLDS,
  MOUNTAINOUS_CITIES,
  MS_TO_KMH,
} from './constants';
import { isMountainousRegion, convertWindSpeedToKmh } from './environmentUtils';
import {
  Flame,
  Snowflake,
  CloudRain,
  Waves,
  Wind,
  Zap,
  Eye,
  Droplets,
  AlertTriangle,
} from 'lucide-react';
import { ReactElement } from 'react';

export type HazardSeverity = 'low' | 'moderate' | 'high' | 'extreme';

export interface NaturalHazard {
  type: string;
  severity: HazardSeverity;
  icon: ReactElement;
  title: string;
  description: string;
  color: string;
}

/**
 * Detect heat wave hazards based on temperature
 */
function detectHeatWaveHazards(data: EnvironmentalData, hazards: NaturalHazard[]): void {
  if (data.temperature >= TEMPERATURE_THRESHOLDS.UNHEALTHY_MAX) {
    hazards.push({
      type: 'heatwave',
      severity: 'extreme',
      icon: <Flame className="w-5 h-5" />,
      title: 'Extreme Heat Warning',
      description: `Temperature is ${data.temperature.toFixed(1)}°C. Danger of heat stroke. Stay indoors and hydrated.`,
      color: 'bg-red-600',
    });
  } else if (data.temperature >= TEMPERATURE_THRESHOLDS.MODERATE_MAX) {
    hazards.push({
      type: 'heatwave',
      severity: 'high',
      icon: <Flame className="w-5 h-5" />,
      title: 'Heat Wave Alert',
      description: `High temperature of ${data.temperature.toFixed(1)}°C. Limit outdoor activities during peak hours.`,
      color: 'bg-orange-500',
    });
  }
}

/**
 * Detect cold snap hazards based on temperature
 */
function detectColdHazards(data: EnvironmentalData, hazards: NaturalHazard[]): void {
  if (data.temperature <= TEMPERATURE_THRESHOLDS.EXTREME_COLD) {
    hazards.push({
      type: 'cold',
      severity: 'extreme',
      icon: <Snowflake className="w-5 h-5" />,
      title: 'Extreme Cold Warning',
      description: `Temperature is ${data.temperature.toFixed(1)}°C. Risk of hypothermia and frostbite.`,
      color: 'bg-blue-600',
    });
  } else if (data.temperature <= TEMPERATURE_THRESHOLDS.COLD_WARNING) {
    hazards.push({
      type: 'cold',
      severity: 'high',
      icon: <Snowflake className="w-5 h-5" />,
      title: 'Freezing Conditions',
      description: `Temperature is ${data.temperature.toFixed(1)}°C. Icy conditions possible. Dress warmly.`,
      color: 'bg-blue-400',
    });
  }
}

/**
 * Detect cloudburst and flood hazards based on rainfall
 */
function detectRainfallHazards(data: EnvironmentalData, hazards: NaturalHazard[]): void {
  const rainfall = data.rainfall || 0;

  // Cloudburst Detection
  if (rainfall >= RAINFALL_THRESHOLDS.CLOUDBURST) {
    hazards.push({
      type: 'cloudburst',
      severity: 'extreme',
      icon: <CloudRain className="w-5 h-5" />,
      title: 'Cloudburst Warning',
      description: `Extreme rainfall of ${rainfall.toFixed(1)}mm/hour detected. Sudden intense downpour may cause flash floods and landslides. Seek higher ground immediately.`,
      color: 'bg-purple-700',
    });
  } else if (rainfall >= RAINFALL_THRESHOLDS.FLOOD_ALERT) {
    hazards.push({
      type: 'cloudburst',
      severity: 'high',
      icon: <CloudRain className="w-5 h-5" />,
      title: 'Potential Cloudburst Alert',
      description: `Very heavy rainfall of ${rainfall.toFixed(1)}mm/hour. Risk of cloudburst conditions. Stay alert for flash flooding.`,
      color: 'bg-purple-600',
    });
  }

  // Flood Detection
  if (rainfall >= RAINFALL_THRESHOLDS.FLOOD_WARNING && rainfall < RAINFALL_THRESHOLDS.FLOOD_ALERT) {
    hazards.push({
      type: 'flooding',
      severity: 'high',
      icon: <Waves className="w-5 h-5" />,
      title: 'Flood Warning',
      description: `Heavy rainfall of ${rainfall.toFixed(1)}mm. High risk of flooding in low-lying areas. Avoid waterways and seek higher ground if in flood-prone zones.`,
      color: 'bg-blue-600',
    });
  } else if (rainfall >= RAINFALL_THRESHOLDS.HEAVY && rainfall < RAINFALL_THRESHOLDS.FLOOD_WARNING) {
    hazards.push({
      type: 'flooding',
      severity: 'moderate',
      icon: <Waves className="w-5 h-5" />,
      title: 'Flood Watch',
      description: `Moderate to heavy rainfall of ${rainfall.toFixed(1)}mm. Possible flooding in low-lying areas. Monitor water levels and stay cautious.`,
      color: 'bg-blue-500',
    });
  }
}

/**
 * Detect tornado and wind hazards based on wind speed
 */
function detectWindHazards(data: EnvironmentalData, hazards: NaturalHazard[]): void {
  const windSpeedKmh = convertWindSpeedToKmh(data.windSpeed);
  const windGustKmh = convertWindSpeedToKmh(data.windGust);
  const maxWindSpeed = Math.max(windSpeedKmh, windGustKmh);

  const hasSevereWeather =
    data.condition?.toLowerCase().includes('thunder') ||
    data.condition?.toLowerCase().includes('storm') ||
    data.condition?.toLowerCase().includes('squall');

  // Tornado Detection
  if (maxWindSpeed >= WIND_THRESHOLDS.EXTREME && hasSevereWeather) {
    hazards.push({
      type: 'tornado',
      severity: 'extreme',
      icon: <Zap className="w-5 h-5" />,
      title: 'Tornado Warning',
      description: `Extreme wind speeds of ${maxWindSpeed.toFixed(1)} km/h with severe weather conditions. Tornado possible. Take shelter immediately in a basement or interior room.`,
      color: 'bg-red-800',
    });
  } else if (maxWindSpeed >= WIND_THRESHOLDS.VERY_STRONG && hasSevereWeather) {
    hazards.push({
      type: 'tornado',
      severity: 'high',
      icon: <Zap className="w-5 h-5" />,
      title: 'Tornado Watch',
      description: `Very high wind speeds of ${maxWindSpeed.toFixed(1)} km/h with severe weather. Conditions favorable for tornado development. Be prepared to take shelter.`,
      color: 'bg-red-700',
    });
  } else if (maxWindSpeed >= WIND_THRESHOLDS.VERY_STRONG) {
    hazards.push({
      type: 'wind',
      severity: 'extreme',
      icon: <Wind className="w-5 h-5" />,
      title: 'Extreme Wind Warning',
      description: `Wind speed of ${maxWindSpeed.toFixed(1)} km/h. Dangerous conditions. Stay indoors and away from windows.`,
      color: 'bg-gray-700',
    });
  } else if (maxWindSpeed >= WIND_THRESHOLDS.STRONG) {
    hazards.push({
      type: 'wind',
      severity: 'high',
      icon: <Wind className="w-5 h-5" />,
      title: 'Strong Wind Alert',
      description: `Wind speed of ${maxWindSpeed.toFixed(1)} km/h. Secure loose objects and use caution outdoors.`,
      color: 'bg-gray-600',
    });
  }
}

/**
 * Detect GLOF (Glacial Lake Outburst Flood) hazards for mountainous regions
 */
function detectGLOFHazards(data: EnvironmentalData, hazards: NaturalHazard[]): void {
  if (!isMountainousRegion(data.city, MOUNTAINOUS_CITIES)) return;

  const rainfall = data.rainfall || 0;
  const rapidTempRise = data.tempMax && data.tempMin && data.tempMax - data.tempMin > 15;
  const highRainfallInMountains = rainfall >= 30;
  const warmWeather = data.temperature > 20;

  if (highRainfallInMountains && warmWeather) {
    hazards.push({
      type: 'glof',
      severity: 'high',
      icon: <Waves className="w-5 h-5" />,
      title: 'GLOF Risk Alert',
      description: `Mountainous region experiencing warm temperatures (${data.temperature.toFixed(1)}°C) with heavy rainfall (${rainfall.toFixed(1)}mm). Increased risk of Glacial Lake Outburst Floods. Monitor water levels and avoid areas downstream from glacial lakes.`,
      color: 'bg-cyan-700',
    });
  } else if (rapidTempRise && warmWeather) {
    hazards.push({
      type: 'glof',
      severity: 'moderate',
      icon: <Waves className="w-5 h-5" />,
      title: 'GLOF Watch',
      description: `Rapid temperature rise in mountainous region. Monitor glacial lake conditions as warming may increase GLOF risk.`,
      color: 'bg-cyan-600',
    });
  }
}

/**
 * Detect visibility hazards
 */
function detectVisibilityHazards(data: EnvironmentalData, hazards: NaturalHazard[]): void {
  if (data.visibility === undefined) return;

  if (data.visibility < VISIBILITY_THRESHOLDS.VERY_LOW) {
    hazards.push({
      type: 'visibility',
      severity: 'high',
      icon: <Eye className="w-5 h-5" />,
      title: 'Very Low Visibility',
      description: `Visibility is ${data.visibility.toFixed(1)} km. Dense fog or heavy conditions. Avoid travel if possible.`,
      color: 'bg-gray-500',
    });
  } else if (data.visibility < VISIBILITY_THRESHOLDS.REDUCED) {
    hazards.push({
      type: 'visibility',
      severity: 'moderate',
      icon: <Eye className="w-5 h-5" />,
      title: 'Reduced Visibility',
      description: `Visibility is ${data.visibility.toFixed(1)} km. Drive with caution.`,
      color: 'bg-gray-400',
    });
  }
}

/**
 * Detect extreme humidity hazards
 */
function detectHumidityHazards(data: EnvironmentalData, hazards: NaturalHazard[]): void {
  if (data.humidity >= 95) {
    hazards.push({
      type: 'humidity',
      severity: 'moderate',
      icon: <Droplets className="w-5 h-5" />,
      title: 'Extremely High Humidity',
      description: `Humidity is ${data.humidity}%. Uncomfortable conditions. Risk of heat-related illness increases.`,
      color: 'bg-blue-300',
    });
  }
}

/**
 * Detect air quality hazards
 */
function detectAirQualityHazards(data: EnvironmentalData, hazards: NaturalHazard[]): void {
  if (data.aqi >= AQI_THRESHOLDS.VERY_UNHEALTHY) {
    hazards.push({
      type: 'air',
      severity: 'extreme',
      icon: <AlertTriangle className="w-5 h-5" />,
      title: 'Hazardous Air Quality',
      description: `AQI is ${data.aqi}. Everyone should avoid all outdoor activities.`,
      color: 'bg-red-700',
    });
  } else if (data.aqi >= AQI_THRESHOLDS.UNHEALTHY) {
    hazards.push({
      type: 'air',
      severity: 'high',
      icon: <AlertTriangle className="w-5 h-5" />,
      title: 'Very Unhealthy Air Quality',
      description: `AQI is ${data.aqi}. Sensitive groups should avoid outdoor activities.`,
      color: 'bg-red-600',
    });
  }
}

/**
 * Analyze environmental data and return all detected natural hazards
 */
export function getNaturalHazards(data: EnvironmentalData): NaturalHazard[] {
  const hazards: NaturalHazard[] = [];

  detectHeatWaveHazards(data, hazards);
  detectColdHazards(data, hazards);
  detectRainfallHazards(data, hazards);
  detectWindHazards(data, hazards);
  detectGLOFHazards(data, hazards);
  detectVisibilityHazards(data, hazards);
  detectHumidityHazards(data, hazards);
  detectAirQualityHazards(data, hazards);

  return hazards;
}

