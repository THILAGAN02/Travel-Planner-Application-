const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Package = require('../models/Package');
const PDFGenerator = require('../utils/PDFGenerator');
router.get('/', async (req, res) => {
  try {
    const packages = await Package.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: packages.length,
      data: packages
    });
  } catch (error) {
    console.error('Error fetching packages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: error.message
    });
  }
});

// @route   GET /api/packages/:id
// @desc    Get single package by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);
    
    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    if (!package.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Package is not available'
      });
    }

    res.json({
      success: true,
      data: package
    });
  } catch (error) {
    console.error('Error fetching package:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid package ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching package',
      error: error.message
    });
  }
});

// @route   POST /api/packages/calculate-cost
// @desc    Calculate cost for a package booking
// @access  Public
router.post('/calculate-cost', [
  body('packageId').isMongoId().withMessage('Valid package ID is required'),
  body('duration').notEmpty().withMessage('Duration is required'),
  body('transport').isIn(['Car', 'Van', 'Bus', 'Bike']).withMessage('Valid transport type is required'),
  body('numberOfPersons').isInt({ min: 1, max: 50 }).withMessage('Number of persons must be between 1 and 50'),
  body('foodCost').optional().isFloat({ min: 0 }).withMessage('Food cost must be a positive number'),
  body('stayCost').optional().isFloat({ min: 0 }).withMessage('Stay cost must be a positive number'),
  body('activitiesCost').optional().isFloat({ min: 0 }).withMessage('Activities cost must be a positive number'),
  body('miscCost').optional().isFloat({ min: 0 }).withMessage('Miscellaneous cost must be a positive number')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      packageId,
      duration,
      transport,
      numberOfPersons,
      pickup = '',
      drop = '',
      foodCost = 0,
      stayCost = 0,
      activitiesCost = 0,
      miscCost = 0
    } = req.body;

    // Find the package
    const package = await Package.findById(packageId);
    if (!package || !package.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Package not found or not available'
      });
    }

    // Validate duration
    if (!package.durationOptions.includes(duration)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid duration option for this package'
      });
    }

    // Calculate costs
    const baseCost = package.baseCost;
    const durationCost = package.durationCosts[duration] || 0;
    const transportMultiplier = package.transportMultipliers.get(transport) || 1.0;
    
    // Calculate pickup and drop point costs
    let pickupCost = 0;
    let dropCost = 0;
    
    if (pickup && package.pickupPoints) {
      const pickupPoint = package.pickupPoints.find(p => p.name === pickup);
      pickupCost = pickupPoint ? pickupPoint.extraCost : 0;
    }
    
    if (drop && package.dropPoints) {
      const dropPoint = package.dropPoints.find(p => p.name === drop);
      dropCost = dropPoint ? dropPoint.extraCost : 0;
    }
    
    const pickupDropExtra = (package.pickupDropExtra || 0) + pickupCost + dropCost;

    // Cost calculation formula
    const transportCost = baseCost * transportMultiplier;
    const subtotal = (baseCost + durationCost + transportCost + pickupDropExtra) * numberOfPersons;
    const optionalExpenses = parseFloat(foodCost) + parseFloat(stayCost) + parseFloat(activitiesCost) + parseFloat(miscCost);
    const totalCost = subtotal + optionalExpenses;

    const costBreakdown = {
      baseCost: baseCost * numberOfPersons,
      durationCost: durationCost * numberOfPersons,
      transportCost: transportCost * numberOfPersons,
      pickupDropExtra: pickupDropExtra * numberOfPersons,
      pickupCost: pickupCost * numberOfPersons,
      dropCost: dropCost * numberOfPersons,
      foodCost: parseFloat(foodCost),
      stayCost: parseFloat(stayCost),
      activitiesCost: parseFloat(activitiesCost),
      miscCost: parseFloat(miscCost),
      subtotal,
      optionalExpenses,
      totalCost
    };

    res.json({
      success: true,
      data: {
        packageName: package.name,
        costBreakdown,
        formula: {
          description: 'Total Cost = (Base Cost + Duration Cost + Transport Cost + Pickup/Drop Extra) × Number of Persons + Optional Expenses',
          calculation: `(${baseCost} + ${durationCost} + ${transportCost} + ${pickupDropExtra}) × ${numberOfPersons} + ${optionalExpenses} = ${totalCost}`
        }
      }
    });

  } catch (error) {
    console.error('Error calculating cost:', error);
    res.status(500).json({
      success: false,
      message: 'Error calculating cost',
      error: error.message
    });
  }
});

// @route   GET /api/packages/:id/pdf
// @desc    Generate and download PDF for a package
// @access  Public
router.get('/:id/pdf', async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);

    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    if (!package.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Package is not available'
      });
    }

    // Generate PDF (currently returns HTML)
    const htmlContent = PDFGenerator.generatePackagePDF(package);

    // Set headers for HTML download (can be easily converted to PDF later)
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="${package.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_details.html"`);

    // Send HTML content
    res.send(htmlContent);

  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating PDF',
      error: error.message
    });
  }
});

module.exports = router;
