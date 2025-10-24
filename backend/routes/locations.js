const express = require('express');
const Machine = require('../models/Machine');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/locations/machines
// @desc    Get all machine locations for map view
// @access  Private
router.get('/machines', authenticateToken, async (req, res) => {
  try {
    const { status, type, district, state } = req.query;
    
    const filter = { isActive: true };
    
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (district) filter['currentLocation.district'] = district;
    if (state) filter['currentLocation.state'] = state;
    
    // Role-based filtering
    if (req.user.role === 'chc_manager') {
      filter.assignedCHC = req.user.assignedCHC;
    } else if (req.user.role === 'field_officer') {
      filter['currentLocation.district'] = req.user.district;
    }
    
    const machines = await Machine.find(filter)
      .select('machineId type status currentLocation operator specifications utilization lastSeen')
      .populate('assignedCHC', 'chcId name location');
    
    res.json({ machines });
  } catch (error) {
    console.error('Get machine locations error:', error);
    res.status(500).json({
      error: 'Failed to fetch machine locations',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;


