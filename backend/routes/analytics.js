const express = require('express');
const Machine = require('../models/Machine');
const UsageLog = require('../models/UsageLog');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard analytics
// @access  Private
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const filter = { isActive: true };
    
    // Role-based filtering
    if (req.user.role === 'chc_manager') {
      filter.assignedCHC = req.user.assignedCHC;
    } else if (req.user.role === 'field_officer') {
      filter['currentLocation.district'] = req.user.district;
    }
    
    const [
      totalMachines,
      activeMachines,
      utilizationStats,
      recentActivity
    ] = await Promise.all([
      Machine.countDocuments(filter),
      Machine.countDocuments({ ...filter, status: 'active' }),
      Machine.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            avgUtilization: { $avg: '$utilization.utilizationPercentage' },
            totalOperatingHours: { $sum: '$utilization.thisMonthOperatingHours' }
          }
        }
      ]),
      UsageLog.find({ status: 'active' })
        .populate('machine', 'machineId type status')
        .populate('chc', 'chcId name')
        .sort({ startTime: -1 })
        .limit(10)
    ]);
    
    res.json({
      overview: {
        totalMachines,
        activeMachines,
        utilization: utilizationStats[0] || { avgUtilization: 0, totalOperatingHours: 0 }
      },
      recentActivity
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({
      error: 'Failed to fetch dashboard analytics',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;


