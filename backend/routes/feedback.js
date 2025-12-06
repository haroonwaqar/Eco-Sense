import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/feedback - Submit feedback
router.post('/', async (req, res) => {
  try {
    const { city, rating, comment, email } = req.body;
    
    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        error: 'Rating must be between 1 and 5'
      });
    }
    
    const feedback = await prisma.feedback.create({
      data: {
        city: city || null,
        rating: parseInt(rating),
        comment: comment || null,
        email: email || null,
        status: 'new'
      }
    });
    
    res.json({
      success: true,
      data: feedback,
      message: 'Thank you for your feedback!'
    });
  } catch (error) {
    console.error('Error creating feedback:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to submit feedback'
    });
  }
});

// GET /api/feedback - Get all feedback (admin view)
router.get('/', async (req, res) => {
  try {
    const status = req.query.status; // 'new', 'reviewed', 'resolved'
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;
    
    const where = {};
    if (status) {
      where.status = status;
    }
    
    const [feedback, total] = await Promise.all([
      prisma.feedback.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: limit,
        skip: offset
      }),
      prisma.feedback.count({ where })
    ]);
    
    res.json({
      success: true,
      data: feedback,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });
  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch feedback'
    });
  }
});

// PATCH /api/feedback/:id/status - Update feedback status
router.patch('/:id/status', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    
    if (!['new', 'reviewed', 'resolved'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be: new, reviewed, or resolved'
      });
    }
    
    const feedback = await prisma.feedback.update({
      where: { id },
      data: { status }
    });
    
    res.json({
      success: true,
      data: feedback
    });
  } catch (error) {
    console.error('Error updating feedback status:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update feedback status'
    });
  }
});

// GET /api/feedback/stats - Get feedback statistics
router.get('/stats', async (req, res) => {
  try {
    const [total, avgRating, byStatus, byRating] = await Promise.all([
      prisma.feedback.count(),
      prisma.feedback.aggregate({
        _avg: { rating: true }
      }),
      prisma.feedback.groupBy({
        by: ['status'],
        _count: true
      }),
      prisma.feedback.groupBy({
        by: ['rating'],
        _count: true
      })
    ]);
    
    res.json({
      success: true,
      data: {
        total,
        averageRating: avgRating._avg.rating || 0,
        byStatus: byStatus.reduce((acc, item) => {
          acc[item.status] = item._count;
          return acc;
        }, {}),
        byRating: byRating.reduce((acc, item) => {
          acc[item.rating] = item._count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Error fetching feedback stats:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch feedback statistics'
    });
  }
});

export default router;

