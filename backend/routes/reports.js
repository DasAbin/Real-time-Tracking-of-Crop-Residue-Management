const express = require('express');
const Machine = require('../models/Machine');
const UsageLog = require('../models/UsageLog');
const CustomHiringCentre = require('../models/CustomHiringCentre');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reports/utilization
// @desc    Generate utilization report
// @access  Private
router.get('/utilization', authenticateToken, async (req, res) => {
  try {
    const { period = 'month', format = 'json' } = req.query;
    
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
    
    const machines = await Machine.find({ isActive: true })
      .populate('assignedCHC', 'chcId name location');
    
    const utilizationData = machines.map(machine => ({
      machineId: machine.machineId,
      type: machine.type,
      status: machine.status,
      utilization: machine.utilization.utilizationPercentage,
      operatingHours: machine.utilization.thisMonthOperatingHours,
      chc: machine.assignedCHC,
      location: machine.currentLocation
    }));
    
    if (format === 'csv') {
      // Generate CSV format
      const csv = generateCSV(utilizationData);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="utilization-report.csv"');
      return res.send(csv);
    }
    
    res.json({ utilizationData });
  } catch (error) {
    console.error('Generate utilization report error:', error);
    res.status(500).json({
      error: 'Failed to generate utilization report',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

function generateCSV(data) {
  const headers = ['Machine ID', 'Type', 'Status', 'Utilization %', 'Operating Hours', 'CHC', 'District', 'State'];
  const rows = data.map(item => [
    item.machineId,
    item.type,
    item.status,
    item.utilization,
    item.operatingHours,
    item.chc?.name || '',
    item.location.district,
    item.location.state
  ]);
  
  return [headers, ...rows].map(row => row.join(',')).join('\n');
}

module.exports = router;


