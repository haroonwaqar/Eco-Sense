/**
 * Application-wide constants
 */

export const CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Sialkot',
  'London',
  'New York',
  'Tokyo',
  'Paris',
  'Delhi',
  'Mumbai',
  'Dubai',
  'Singapore',
  'Sydney',
  'Melbourne',
  'Beijing',
  'Shanghai',
  'Los Angeles',
  'Chicago',
  'Toronto',
  'Bangalore',
] as const;

export const MOUNTAINOUS_CITIES = [
  'Islamabad',
  'Skardu',
  'Gilgit',
  'Murree',
  'Nathiagali',
  'Kaghan',
  'Swat',
  'Chitral',
] as const;

export const DEFAULT_CITY = 'Lahore' as const;

// Refresh intervals (in milliseconds)
export const REFRESH_INTERVAL = 60000; // 60 seconds

// AQI thresholds
export const AQI_THRESHOLDS = {
  GOOD: 50,
  MODERATE: 100,
  UNHEALTHY_SENSITIVE: 150,
  UNHEALTHY: 200,
  VERY_UNHEALTHY: 300,
  HAZARDOUS: 300,
} as const;

// Temperature thresholds (Celsius)
export const TEMPERATURE_THRESHOLDS = {
  SAFE_MAX: 35,
  MODERATE_MAX: 40,
  UNHEALTHY_MAX: 45,
  SAFE_MIN: 0,
  COLD_WARNING: 0,
  EXTREME_COLD: -5,
} as const;

// Humidity thresholds (percentage)
export const HUMIDITY_THRESHOLDS = {
  SAFE_MIN: 30,
  SAFE_MAX: 70,
  MODERATE_MAX: 85,
  UNHEALTHY_MAX: 95,
} as const;

// Rainfall thresholds (mm/hour)
export const RAINFALL_THRESHOLDS = {
  MODERATE: 10,
  HEAVY: 25,
  FLOOD_WARNING: 50,
  FLOOD_ALERT: 75,
  CLOUDBURST: 100,
} as const;

// Wind speed thresholds (km/h)
export const WIND_THRESHOLDS = {
  STRONG: 60,
  VERY_STRONG: 90,
  EXTREME: 110,
} as const;

// Visibility thresholds (km)
export const VISIBILITY_THRESHOLDS = {
  REDUCED: 3,
  VERY_LOW: 1,
} as const;

// Conversion factors
export const MS_TO_KMH = 3.6; // meters per second to kilometers per hour

