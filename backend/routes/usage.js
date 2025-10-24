const express = require('express');
const UsageLog = require('../models/UsageLog');
const Machine = require('../models/Machine');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/usage/analytics
// @desc    Get usage analytics
// @access  Private
router.get('/analytics', authenticateToken, async (req, res) => {
  try {
    const { period = 'week', machineId, chcId } = req.query;
    
    let startDate = new Date();
    switch (period) {
      case 'day':
        startDate.setDate(startDate.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
    }
    
    const filter = { startTime: { $gte: startDate } };
    
    if (machineId) filter.machine = machineId;
    if (chcId) filter.chc = chcId;
    
    const analytics = await UsageLog.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          totalDuration: { $sum: '$duration' },
          totalAreaCovered: { $sum: '$workDetails.areaCovered' },
          avgEfficiency: { $avg: '$performance.efficiency' },
          avgSpeed: { $avg: '$operational.averageSpeed' },
          totalFuelConsumed: { $sum: '$operational.fuelConsumption.consumed' }
        }
      }
    ]);
    
    res.json({ analytics: analytics[0] || {} });
  } catch (error) {
    console.error('Get usage analytics error:', error);
    res.status(500).json({
      error: 'Failed to fetch usage analytics',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;


