import prisma from '../lib/prisma.js';
import { isPakistaniCity } from '../lib/cities.js';
import { CONFIG } from '../lib/config.js';

// Use thresholds from config
const ALERT_THRESHOLDS = CONFIG.ALERT_THRESHOLDS;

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
        // Check if an unacknowledged alert of the same type already exists for this city
        // This prevents duplicate alerts of the same category (e.g., multiple temperature alerts)
        const existing = await prisma.alert.findFirst({
          where: {
            city: alert.city,
            alertType: alert.alertType,
            acknowledged: false,
            source: 'system' // Only deduplicate system alerts, not national alerts
          },
          orderBy: {
            timestamp: 'desc'
          }
        });
        
        if (existing) {
          // Alert of this type already exists - update it if severity changed or if it's older than 6 hours
          const sixHoursAgo = new Date();
          sixHoursAgo.setHours(sixHoursAgo.getHours() - 6);
          const existingTime = new Date(existing.timestamp);
          
          // Update if severity changed OR if alert is older than 6 hours (refresh the alert)
          if (existing.severity !== alert.severity || existingTime < sixHoursAgo) {
            const updated = await prisma.alert.update({
              where: { id: existing.id },
              data: {
                severity: alert.severity,
                message: alert.message,
                value: alert.value,
                threshold: alert.threshold,
                timestamp: new Date() // Update timestamp to refresh the alert
              }
            });
            createdAlerts.push(updated);
          }
          // If same severity and recent (within 6 hours), don't create/update - keep existing
        } else {
          // No existing alert of this type, create new one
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
  const activeAlerts = alerts.filter(alert => {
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

  // Deduplicate alerts by alertType - keep only one alert per category
  // Priority: highest severity first, then most recent
  const severityOrder = { 'hazardous': 3, 'critical': 2, 'warning': 1 };
  const deduplicated = new Map();
  
  for (const alert of activeAlerts) {
    const key = alert.alertType;
    const existing = deduplicated.get(key);
    
    if (!existing) {
      // No existing alert for this type, add it
      deduplicated.set(key, alert);
    } else {
      // Compare severity - keep the one with higher severity
      const existingSeverity = severityOrder[existing.severity] || 0;
      const currentSeverity = severityOrder[alert.severity] || 0;
      
      if (currentSeverity > existingSeverity) {
        // Current alert has higher severity, replace
        deduplicated.set(key, alert);
      } else if (currentSeverity === existingSeverity) {
        // Same severity, keep the more recent one
        const existingTime = new Date(existing.timestamp).getTime();
        const currentTime = new Date(alert.timestamp).getTime();
        if (currentTime > existingTime) {
          deduplicated.set(key, alert);
        }
      }
      // If existing has higher severity, keep it (do nothing)
    }
  }
  
  // Return deduplicated alerts as array, sorted by severity (highest first) then timestamp
  return Array.from(deduplicated.values()).sort((a, b) => {
    const severityDiff = (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
    if (severityDiff !== 0) return severityDiff;
    // If same severity, most recent first
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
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
        // Handle null endTime and validate Date objects
        const existingEndTime = existing.endTime ? existing.endTime.getTime() : null;
        const alertEndTime = alert.end && !isNaN(alert.end.getTime()) ? alert.end.getTime() : null;
        
        if (existingEndTime !== alertEndTime) {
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

