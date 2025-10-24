const express = require('express');
const CustomHiringCentre = require('../models/CustomHiringCentre');
const Machine = require('../models/Machine');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/chc
// @desc    Get all Custom Hiring Centres
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, district, state, status } = req.query;
    
    const filter = { isActive: true };
    
    if (district) filter['location.district'] = district;
    if (state) filter['location.state'] = state;
    if (status) filter.status = status;
    
    const chcs = await CustomHiringCentre.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await CustomHiringCentre.countDocuments(filter);
    
    res.json({
      chcs,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get CHCs error:', error);
    res.status(500).json({
      error: 'Failed to fetch CHCs',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;


