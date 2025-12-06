import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Alert thresholds
const ALERT_THRESHOLDS = {
  aqi: {
    warning: 100,
    critical: 150,
    hazardous: 200
  },
  temperature: {
    warning: { min: 5, max: 35 },
    critical: { min: 0, max: 40 },
    hazardous: { min: -10, max: 45 }
  },
  humidity: {
    warning: { min: 20, max: 80 },
    critical: { min: 10, max: 90 },
    hazardous: { min: 5, max: 95 }
  },
  rainfall: {
    warning: 10, // mm per hour
    critical: 25,
    hazardous: 50
  }
};

/**
 * Check if environmental data triggers any alerts
 */
export async function checkAndCreateAlerts(environmentalData) {
  const alerts = [];
  const { city, aqi, temperature, humidity, rainfall } = environmentalData;

  // Check AQI alerts
  if (aqi >= ALERT_THRESHOLDS.aqi.hazardous) {
    alerts.push({
      city,
      alertType: 'aqi',
      severity: 'hazardous',
      message: `Hazardous air quality! AQI is ${aqi}. Avoid outdoor activities.`,
      value: aqi,
      threshold: ALERT_THRESHOLDS.aqi.hazardous
    });
  } else if (aqi >= ALERT_THRESHOLDS.aqi.critical) {
    alerts.push({
      city,
      alertType: 'aqi',
      severity: 'critical',
      message: `Critical air quality! AQI is ${aqi}. Sensitive groups should avoid outdoor activities.`,
      value: aqi,
      threshold: ALERT_THRESHOLDS.aqi.critical
    });
  } else if (aqi >= ALERT_THRESHOLDS.aqi.warning) {
    alerts.push({
      city,
      alertType: 'aqi',
      severity: 'warning',
      message: `Moderate air quality. AQI is ${aqi}.`,
      value: aqi,
      threshold: ALERT_THRESHOLDS.aqi.warning
    });
  }

  // Check temperature alerts
  if (temperature <= ALERT_THRESHOLDS.temperature.hazardous.min || 
      temperature >= ALERT_THRESHOLDS.temperature.hazardous.max) {
    alerts.push({
      city,
      alertType: 'temperature',
      severity: 'hazardous',
      message: `Hazardous temperature! ${temperature.toFixed(1)}°C. Take extreme precautions.`,
      value: temperature,
      threshold: temperature < 0 ? ALERT_THRESHOLDS.temperature.hazardous.min : ALERT_THRESHOLDS.temperature.hazardous.max
    });
  } else if (temperature <= ALERT_THRESHOLDS.temperature.critical.min || 
             temperature >= ALERT_THRESHOLDS.temperature.critical.max) {
    alerts.push({
      city,
      alertType: 'temperature',
      severity: 'critical',
      message: `Critical temperature! ${temperature.toFixed(1)}°C. Stay indoors if possible.`,
      value: temperature,
      threshold: temperature < 10 ? ALERT_THRESHOLDS.temperature.critical.min : ALERT_THRESHOLDS.temperature.critical.max
    });
  } else if (temperature <= ALERT_THRESHOLDS.temperature.warning.min || 
             temperature >= ALERT_THRESHOLDS.temperature.warning.max) {
    alerts.push({
      city,
      alertType: 'temperature',
      severity: 'warning',
      message: `Extreme temperature: ${temperature.toFixed(1)}°C. Dress appropriately.`,
      value: temperature,
      threshold: temperature < 15 ? ALERT_THRESHOLDS.temperature.warning.min : ALERT_THRESHOLDS.temperature.warning.max
    });
  }

  // Check humidity alerts
  if (humidity <= ALERT_THRESHOLDS.humidity.hazardous.min || 
      humidity >= ALERT_THRESHOLDS.humidity.hazardous.max) {
    alerts.push({
      city,
      alertType: 'humidity',
      severity: 'hazardous',
      message: `Hazardous humidity level! ${humidity}%.`,
      value: humidity,
      threshold: humidity < 50 ? ALERT_THRESHOLDS.humidity.hazardous.min : ALERT_THRESHOLDS.humidity.hazardous.max
    });
  } else if (humidity <= ALERT_THRESHOLDS.humidity.critical.min || 
             humidity >= ALERT_THRESHOLDS.humidity.critical.max) {
    alerts.push({
      city,
      alertType: 'humidity',
      severity: 'critical',
      message: `Critical humidity level! ${humidity}%.`,
      value: humidity,
      threshold: humidity < 50 ? ALERT_THRESHOLDS.humidity.critical.min : ALERT_THRESHOLDS.humidity.critical.max
    });
  } else if (humidity <= ALERT_THRESHOLDS.humidity.warning.min || 
             humidity >= ALERT_THRESHOLDS.humidity.warning.max) {
    alerts.push({
      city,
      alertType: 'humidity',
      severity: 'warning',
      message: `Unusual humidity level: ${humidity}%.`,
      value: humidity,
      threshold: humidity < 50 ? ALERT_THRESHOLDS.humidity.warning.min : ALERT_THRESHOLDS.humidity.warning.max
    });
  }

  // Check rainfall alerts (if rainfall data is available)
  if (rainfall !== null && rainfall !== undefined) {
    if (rainfall >= ALERT_THRESHOLDS.rainfall.hazardous) {
      alerts.push({
        city,
        alertType: 'rainfall',
        severity: 'hazardous',
        message: `Heavy rainfall warning! ${rainfall.toFixed(1)}mm. Risk of flooding.`,
        value: rainfall,
        threshold: ALERT_THRESHOLDS.rainfall.hazardous
      });
    } else if (rainfall >= ALERT_THRESHOLDS.rainfall.critical) {
      alerts.push({
        city,
        alertType: 'rainfall',
        severity: 'critical',
        message: `Heavy rainfall! ${rainfall.toFixed(1)}mm. Avoid unnecessary travel.`,
        value: rainfall,
        threshold: ALERT_THRESHOLDS.rainfall.critical
      });
    } else if (rainfall >= ALERT_THRESHOLDS.rainfall.warning) {
      alerts.push({
        city,
        alertType: 'rainfall',
        severity: 'warning',
        message: `Moderate rainfall: ${rainfall.toFixed(1)}mm.`,
        value: rainfall,
        threshold: ALERT_THRESHOLDS.rainfall.warning
      });
    }
  }

  // Store alerts in database
  const createdAlerts = [];
  for (const alert of alerts) {
    try {
      const created = await prisma.alert.create({
        data: alert
      });
      createdAlerts.push(created);
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  }

  return createdAlerts;
}

/**
 * Get active alerts for a city
 */
export async function getActiveAlerts(city, hours = 24) {
  const since = new Date();
  since.setHours(since.getHours() - hours);

  return await prisma.alert.findMany({
    where: {
      city: city,
      timestamp: {
        gte: since
      },
      acknowledged: false
    },
    orderBy: {
      timestamp: 'desc'
    }
  });
}

/**
 * Acknowledge an alert
 */
export async function acknowledgeAlert(alertId) {
  return await prisma.alert.update({
    where: { id: alertId },
    data: { acknowledged: true }
  });
}

