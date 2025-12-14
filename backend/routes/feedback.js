import express from 'express';
import prisma from '../lib/prisma.js';

const router = express.Router();

// POST /api/feedback - Submit feedback
router.post('/', async (req, res) => {
  try {
    const { city, rating, comment, email } = req.body;
    
    // Validation
    if (!rating || isNaN(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        error: 'Rating must be a number between 1 and 5'
      });
    }
    
    // Validate city if provided
    if (city && (typeof city !== 'string' || city.trim().length === 0 || city.length > 100)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid city name. City must be between 1 and 100 characters.'
      });
    }
    
    // Validate email if provided
    if (email && typeof email === 'string' && email.trim().length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid email format'
        });
      }
    }
    
    // Validate comment length if provided
    if (comment && typeof comment === 'string' && comment.length > 5000) {
      return res.status(400).json({
        success: false,
        error: 'Comment must be less than 5000 characters'
      });
    }
    
    const feedback = await prisma.feedback.create({
      data: {
        city: city?.trim() || null,
        rating: parseInt(rating, 10),
        comment: comment?.trim() || null,
        email: email?.trim() || null,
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

