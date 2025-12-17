import express from 'express';
import prisma from '../lib/prisma.js';
import { normalizeCity, parseNumberInRange } from '../lib/validation.js';
import { isPakistaniCity } from '../lib/cities.js';
import { getActiveAlerts, acknowledgeAlert, storeNationalWeatherAlerts } from '../services/alertService.js';
import { fetchNationalWeatherAlertsForCity } from '../services/environmentService.js';

const router = express.Router();

// GET /api/alerts?city=Lahore&hours=24 - Get active alerts for a city
router.get('/', async (req, res) => {
  try {
    const cityResult = normalizeCity(req.query.city);
    if (!cityResult.valid) {
      return res.status(400).json({
        success: false,
        error: cityResult.message
      });
    }
    const city = cityResult.city;

    const hoursResult = parseNumberInRange(req.query.hours, {
      defaultValue: 24,
      min: 1,
      max: 168,
      name: 'hours',
      message: 'Invalid hours. Hours must be between 1 and 168 (7 days).'
    });
    if (!hoursResult.valid) {
      return res.status(400).json({
        success: false,
        error: hoursResult.message
      });
    }
    const hours = hoursResult.value;
    const refreshNational = req.query.refreshNational === 'true'; // Option to refresh national alerts
    
    // If requested, fetch fresh national weather alerts
    if (refreshNational) {
      try {
        const nationalAlerts = await fetchNationalWeatherAlertsForCity(city);
        if (nationalAlerts.length > 0) {
          await storeNationalWeatherAlerts(city, nationalAlerts);
        }
      } catch (error) {
        // Don't fail if national alerts can't be fetched
        console.warn('Could not refresh national weather alerts:', error.message);
      }
      
      // Also refresh PMD alerts for Pakistani cities
      if (isPakistaniCity(city)) {
        try {
          const { storePMDAlerts } = await import('../services/pmdAlertsService.js');
          await storePMDAlerts();
        } catch (error) {
          console.warn('Could not refresh PMD alerts:', error.message);
        }
      }
    }
    
    const alerts = await getActiveAlerts(city, hours);
    
    // Separate system alerts from national alerts
    const systemAlerts = alerts.filter(a => a.source === 'system' || !a.source);
    const nationalAlerts = alerts.filter(a => a.source === 'national');
    
    res.json({
      success: true,
      data: alerts,
      count: alerts.length,
      systemAlerts: systemAlerts.length,
      nationalAlerts: nationalAlerts.length
    });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch alerts'
    });
  }
});

// POST /api/alerts/:id/acknowledge - Acknowledge an alert
router.post('/:id/acknowledge', async (req, res) => {
  try {
    const alertId = parseInt(req.params.id);
    
    if (isNaN(alertId) || alertId < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid alert ID. Must be a positive integer.'
      });
    }
    
    // Check if alert exists before trying to acknowledge
    const existingAlert = await prisma.alert.findUnique({
      where: { id: alertId }
    });
    
    if (!existingAlert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }
    
    const alert = await acknowledgeAlert(alertId);
    
    res.json({
      success: true,
      data: alert
    });
  } catch (error) {
    console.error('Error acknowledging alert:', error);
    
    // Handle Prisma errors
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to acknowledge alert'
    });
  }
});

// GET /api/alerts/stats - Get alert statistics
router.get('/stats', async (req, res) => {
  try {
    const city = req.query.city;
    const hours = parseInt(req.query.hours) || 24;
    const since = new Date();
    since.setHours(since.getHours() - hours);
    
    const where = {
      timestamp: { gte: since }
    };
    
    if (city) {
      where.city = city;
    }
    
    const [total, byType, bySeverity] = await Promise.all([
      prisma.alert.count({ where }),
      prisma.alert.groupBy({
        by: ['alertType'],
        where,
        _count: true
      }),
      prisma.alert.groupBy({
        by: ['severity'],
        where,
        _count: true
      })
    ]);
    
    res.json({
      success: true,
      data: {
        total,
        byType: byType.reduce((acc, item) => {
          acc[item.alertType] = item._count;
          return acc;
        }, {}),
        bySeverity: bySeverity.reduce((acc, item) => {
          acc[item.severity] = item._count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Error fetching alert stats:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch alert statistics'
    });
  }
});

export default router;

