const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Package = require('../models/Package');
const { authenticateToken, requireOwnershipOrAdmin, optionalAuth } = require('../middleware/auth');

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Public (but can use auth if available)
router.post('/', [
  optionalAuth,
  body('packageId').isMongoId().withMessage('Valid package ID is required'),
  body('customerDetails.name').trim().notEmpty().withMessage('Customer name is required'),
  body('customerDetails.email').isEmail().withMessage('Valid email is required'),
  body('customerDetails.phone').isMobilePhone().withMessage('Valid phone number is required'),
  body('duration').notEmpty().withMessage('Duration is required'),
  body('pickup').trim().notEmpty().withMessage('Pickup location is required'),
  body('drop').trim().notEmpty().withMessage('Drop location is required'),
  body('transport').isIn(['Car', 'Van', 'Bus', 'Bike']).withMessage('Valid transport type is required'),
  body('numberOfPersons').isInt({ min: 1, max: 50 }).withMessage('Number of persons must be between 1 and 50'),
  body('travelDate').isISO8601().withMessage('Valid travel date is required'),
  body('bookingType').isIn(['Book Now', 'Advanced Book']).withMessage('Valid booking type is required'),
  body('totalCost').isFloat({ min: 0 }).withMessage('Valid total cost is required')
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
      customerDetails,
      duration,
      pickup,
      drop,
      transport,
      numberOfPersons,
      travelDate,
      bookingType,
      costBreakdown,
      totalCost,
      specialRequests = ''
    } = req.body;

    // Verify package exists and is active
    const package = await Package.findById(packageId);
    if (!package || !package.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Package not found or not available'
      });
    }

    // Validate duration option
    if (!package.durationOptions.includes(duration)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid duration option for this package'
      });
    }

    // Check if travel date is in the future
    const travelDateTime = new Date(travelDate);
    if (travelDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Travel date must be in the future'
      });
    }

    // Recalculate cost to ensure accuracy (security measure)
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

    const calculatedTransportCost = baseCost * transportMultiplier;
    const calculatedSubtotal = (baseCost + durationCost + calculatedTransportCost + pickupDropExtra) * numberOfPersons;
    
    const optionalExpenses = (costBreakdown?.foodCost || 0) + 
                           (costBreakdown?.stayCost || 0) + 
                           (costBreakdown?.activitiesCost || 0) + 
                           (costBreakdown?.miscCost || 0);
    
    const calculatedTotalCost = calculatedSubtotal + optionalExpenses;

    // Allow small rounding differences (within 1 rupee)
    if (Math.abs(calculatedTotalCost - totalCost) > 1) {
      return res.status(400).json({
        success: false,
        message: 'Cost calculation mismatch. Please recalculate the cost.',
        calculatedCost: calculatedTotalCost,
        providedCost: totalCost
      });
    }

    // Use authenticated user ID if available, otherwise use email
    const userId = req.user ? req.user._id.toString() : customerDetails.email;

    // Create booking
    const booking = new Booking({
      userId,
      packageId,
      customerDetails,
      duration,
      pickup,
      drop,
      transport,
      numberOfPersons,
      travelDate: travelDateTime,
      costBreakdown: {
        baseCost: baseCost * numberOfPersons,
        durationCost: durationCost * numberOfPersons,
        transportCost: calculatedTransportCost * numberOfPersons,
        pickupDropExtra: pickupDropExtra * numberOfPersons,
        pickupCost: pickupCost * numberOfPersons,
        dropCost: dropCost * numberOfPersons,
        foodCost: costBreakdown?.foodCost || 0,
        stayCost: costBreakdown?.stayCost || 0,
        activitiesCost: costBreakdown?.activitiesCost || 0,
        miscCost: costBreakdown?.miscCost || 0
      },
      totalCost: calculatedTotalCost,
      bookingType,
      specialRequests
    });

    await booking.save();

    // Populate package details for response
    await booking.populate('packageId');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: error.message
    });
  }
});

// @route   GET /api/bookings/user/:userId
// @desc    Get all bookings for a user
// @access  Private (user can only see their own bookings, admin can see all)
router.get('/user/:userId', authenticateToken, requireOwnershipOrAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, limit = 10, page = 1 } = req.query;

    // Build query
    const query = { userId };
    if (status && ['Pending', 'Approved', 'Rejected', 'Cancelled'].includes(status)) {
      query.status = status;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get bookings with package details
    const bookings = await Booking.find(query)
      .populate('packageId')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    // Filter out bookings where package no longer exists
    const validBookings = bookings.filter(booking => booking.packageId);

    // Get total count for pagination (only count valid bookings)
    const totalBookings = await Booking.countDocuments({
      ...query,
      packageId: { $exists: true, $ne: null }
    });

    res.json({
      success: true,
      data: validBookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalBookings / parseInt(limit)),
        totalBookings,
        hasNextPage: skip + validBookings.length < totalBookings,
        hasPrevPage: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message
    });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get single booking by ID
// @access  Public (should be protected in production)
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('packageId');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if package still exists
    if (!booking.packageId) {
      return res.status(404).json({
        success: false,
        message: 'Package information for this booking is no longer available'
      });
    }

    res.json({
      success: true,
      data: booking
    });

  } catch (error) {
    console.error('Error fetching booking:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching booking',
      error: error.message
    });
  }
});

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel a booking
// @access  Public (should be protected in production)
router.put('/:id/cancel', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can be cancelled'
      });
    }

    booking.status = 'Cancelled';
    await booking.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: error.message
    });
  }
});

module.exports = router;
