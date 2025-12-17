import { EnvironmentalData } from './api';
import {
  AQI_THRESHOLDS,
  TEMPERATURE_THRESHOLDS,
  HUMIDITY_THRESHOLDS,
  RAINFALL_THRESHOLDS,
  MS_TO_KMH,
} from './constants';

export type StatusType = 'safe' | 'moderate' | 'unhealthy' | 'hazardous';

/**
 * Get AQI status based on AQI value
 */
export function getAQIStatus(aqi: number): StatusType {
  if (aqi <= AQI_THRESHOLDS.GOOD) return 'safe';
  if (aqi <= AQI_THRESHOLDS.MODERATE) return 'moderate';
  if (aqi <= AQI_THRESHOLDS.UNHEALTHY) return 'unhealthy';
  return 'hazardous';
}

/**
 * Get AQI status text with detailed description
 */
export function getAQIStatusText(aqi: number): string {
  if (aqi <= AQI_THRESHOLDS.GOOD) return 'Good';
  if (aqi <= AQI_THRESHOLDS.MODERATE) return 'Moderate';
  if (aqi <= AQI_THRESHOLDS.UNHEALTHY_SENSITIVE) return 'Unhealthy for Sensitive';
  if (aqi <= AQI_THRESHOLDS.UNHEALTHY) return 'Unhealthy';
  if (aqi <= AQI_THRESHOLDS.VERY_UNHEALTHY) return 'Very Unhealthy';
  return 'Hazardous';
}

/**
 * Get temperature status based on temperature value
 */
export function getTemperatureStatus(temp: number): StatusType {
  if (temp >= TEMPERATURE_THRESHOLDS.SAFE_MIN && temp <= TEMPERATURE_THRESHOLDS.SAFE_MAX) return 'safe';
  if (temp > TEMPERATURE_THRESHOLDS.SAFE_MAX && temp <= TEMPERATURE_THRESHOLDS.MODERATE_MAX) return 'moderate';
  if (temp > TEMPERATURE_THRESHOLDS.MODERATE_MAX && temp <= TEMPERATURE_THRESHOLDS.UNHEALTHY_MAX) return 'unhealthy';
  return 'hazardous';
}

/**
 * Get humidity status based on humidity value
 */
export function getHumidityStatus(humidity: number): StatusType {
  if (humidity >= HUMIDITY_THRESHOLDS.SAFE_MIN && humidity <= HUMIDITY_THRESHOLDS.SAFE_MAX) return 'safe';
  if (humidity > HUMIDITY_THRESHOLDS.SAFE_MAX && humidity <= HUMIDITY_THRESHOLDS.MODERATE_MAX) return 'moderate';
  if (humidity > HUMIDITY_THRESHOLDS.MODERATE_MAX && humidity <= HUMIDITY_THRESHOLDS.UNHEALTHY_MAX) return 'unhealthy';
  return 'hazardous';
}

/**
 * Get rainfall status based on rainfall value
 */
export function getRainfallStatus(rainfall: number | null | undefined): StatusType {
  if (!rainfall || rainfall === 0) return 'safe';
  if (rainfall > 0 && rainfall <= RAINFALL_THRESHOLDS.MODERATE) return 'safe';
  if (rainfall > RAINFALL_THRESHOLDS.MODERATE && rainfall <= RAINFALL_THRESHOLDS.FLOOD_WARNING) return 'moderate';
  if (rainfall > RAINFALL_THRESHOLDS.FLOOD_WARNING && rainfall <= RAINFALL_THRESHOLDS.CLOUDBURST) return 'unhealthy';
  return 'hazardous';
}

/**
 * Get data status based on error state and staleness
 */
export function getDataStatus(error: string | null, isStale?: boolean): 'live' | 'stale' | 'error' {
  if (error) return 'error';
  if (isStale) return 'stale';
  return 'live';
}

/**
 * Convert wind speed from m/s to km/h
 */
export function convertWindSpeedToKmh(windSpeed: number | undefined): number {
  if (windSpeed === undefined) return 0;
  return windSpeed * MS_TO_KMH;
}

/**
 * Check if a city is in a mountainous region
 */
export function isMountainousRegion(city: string, mountainousCities: readonly string[]): boolean {
  const cityLower = city.toLowerCase();
  return mountainousCities.some(
    (mCity) => cityLower.includes(mCity.toLowerCase()) || mCity.toLowerCase().includes(cityLower)
  );
}

