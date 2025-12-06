import express from 'express';
import { PrismaClient } from '@prisma/client';
import { getActiveAlerts, acknowledgeAlert } from '../services/alertService.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/alerts?city=Lahore&hours=24 - Get active alerts for a city
router.get('/', async (req, res) => {
  try {
    const city = req.query.city || 'Lahore';
    const hours = parseInt(req.query.hours) || 24;
    
    const alerts = await getActiveAlerts(city, hours);
    
    res.json({
      success: true,
      data: alerts,
      count: alerts.length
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
    
    if (isNaN(alertId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid alert ID'
      });
    }
    
    const alert = await acknowledgeAlert(alertId);
    
    res.json({
      success: true,
      data: alert
    });
  } catch (error) {
    console.error('Error acknowledging alert:', error);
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

