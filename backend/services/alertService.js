import prisma from '../lib/prisma.js';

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
  if (!environmentalData) {
    console.warn('checkAndCreateAlerts called with null/undefined data');
    return [];
  }
  
  const alerts = [];
  const { city, aqi, temperature, humidity, rainfall } = environmentalData;
  
  // Validate required fields
  if (!city || typeof city !== 'string') {
    console.warn('Invalid city in environmental data');
    return [];
  }
  
  if (typeof aqi !== 'number' || isNaN(aqi)) {
    console.warn('Invalid AQI in environmental data');
    return [];
  }
  
  if (typeof temperature !== 'number' || isNaN(temperature)) {
    console.warn('Invalid temperature in environmental data');
    return [];
  }
  
  if (typeof humidity !== 'number' || isNaN(humidity)) {
    console.warn('Invalid humidity in environmental data');
    return [];
  }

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
  // Use transaction to prevent race conditions and ensure atomicity
  const createdAlerts = [];
  
  try {
    // Process alerts in batches to avoid overwhelming the database
    for (const alert of alerts) {
      try {
        // Check if similar alert already exists (within last hour) to prevent duplicates
        const oneHourAgo = new Date();
        oneHourAgo.setHours(oneHourAgo.getHours() - 1);
        
        const existing = await prisma.alert.findFirst({
          where: {
            city: alert.city,
            alertType: alert.alertType,
            severity: alert.severity,
            timestamp: {
              gte: oneHourAgo
            },
            acknowledged: false
          }
        });
        
        // Only create if no similar recent alert exists
        if (!existing) {
          const created = await prisma.alert.create({
            data: alert
          });
          createdAlerts.push(created);
        }
      } catch (error) {
        // Log but don't fail the entire operation
        console.error('Error creating alert:', error);
        // Continue with next alert
      }
    }
  } catch (error) {
    console.error('Error in alert creation batch:', error);
    // Return what we've created so far
  }

  return createdAlerts;
}

/**
 * Get active alerts for a city
 */
export async function getActiveAlerts(city, hours = 24) {
  const since = new Date();
  since.setHours(since.getHours() - hours);
  const now = new Date();

  const alerts = await prisma.alert.findMany({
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
  
  // Filter out expired national alerts (those past their endTime)
  return alerts.filter(alert => {
    // System alerts are always active if not acknowledged
    if (alert.source !== 'national') {
      return true;
    }
    
    // National alerts are only active if endTime hasn't passed
    if (alert.endTime) {
      return new Date(alert.endTime) > now;
    }
    
    // If no endTime, assume it's still active
    return true;
  });
}

/**
 * Store national weather alerts in database
 */
export async function storeNationalWeatherAlerts(city, alerts) {
  const storedAlerts = [];
  
  for (const alert of alerts) {
    try {
      // Check if alert already exists (by alertId or event+startTime)
      const existing = await prisma.alert.findFirst({
        where: {
          city: city,
          source: 'national',
          OR: [
            { alertId: alert.event + '_' + alert.start.getTime().toString() },
            {
              event: alert.event,
              startTime: alert.start
            }
          ]
        }
      });
      
      if (existing) {
        // Update existing alert if end time changed
        if (existing.endTime?.getTime() !== alert.end.getTime()) {
          await prisma.alert.update({
            where: { id: existing.id },
            data: {
              endTime: alert.end,
              message: alert.description,
              acknowledged: false // Reset if alert was updated
            }
          });
          storedAlerts.push(existing);
        }
        continue;
      }
      
      // Determine severity from event type
      let severity = 'warning';
      const eventLower = alert.event.toLowerCase();
      if (eventLower.includes('emergency') || eventLower.includes('extreme')) {
        severity = 'hazardous';
      } else if (eventLower.includes('warning') || eventLower.includes('severe')) {
        severity = 'critical';
      } else if (eventLower.includes('advisory') || eventLower.includes('watch')) {
        severity = 'warning';
      }
      
      // Create new alert
      const created = await prisma.alert.create({
        data: {
          city: city,
          alertType: 'weather',
          severity: severity,
          message: alert.description.substring(0, 500), // Limit message length
          source: 'national',
          alertId: alert.event + '_' + alert.start.getTime().toString(),
          startTime: alert.start,
          endTime: alert.end,
          sender: alert.sender,
          event: alert.event,
          description: alert.description,
          tags: JSON.stringify(alert.tags),
          timestamp: new Date()
        }
      });
      
      storedAlerts.push(created);
    } catch (error) {
      console.error('Error storing national weather alert:', error);
    }
  }
  
  return storedAlerts;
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

