const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Package = require('../models/Package');
const Booking = require('../models/Booking');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Apply authentication middleware to all admin routes
router.use(authenticateToken);
router.use(requireAdmin);


// PACKAGE MANAGEMENT ROUTES

// @route   POST /api/admin/packages
// @desc    Create a new package (Admin only)
// @access  Admin
router.post('/packages', [
  body('name').trim().notEmpty().withMessage('Package name is required'),
  body('description').notEmpty().withMessage('Package description is required'),
  body('durationOptions').isArray({ min: 1 }).withMessage('At least one duration option is required'),
  body('baseCost').isFloat({ min: 0 }).withMessage('Base cost must be a positive number'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('travelPlan').notEmpty().withMessage('Travel plan is required'),
  body('vehicles').isArray({ min: 1 }).withMessage('At least one vehicle option is required'),
  body('stayDetails').notEmpty().withMessage('Stay details are required')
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

    const packageData = req.body;
    
    // Set default duration costs if not provided
    if (!packageData.durationCosts) {
      packageData.durationCosts = new Map();
      packageData.durationOptions.forEach((duration, index) => {
        packageData.durationCosts.set(duration, index * 1000); // Default increment
      });
    }

    const package = new Package(packageData);
    await package.save();

    res.status(201).json({
      success: true,
      message: 'Package created successfully',
      data: package
    });

  } catch (error) {
    console.error('Error creating package:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating package',
      error: error.message
    });
  }
});

// @route   GET /api/admin/packages
// @desc    Get all packages (including inactive)
// @access  Admin
router.get('/packages', async (req, res) => {
  try {
    const { isActive, limit = 20, page = 1 } = req.query;
    
    // Build query
    const query = {};
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const packages = await Package.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const totalPackages = await Package.countDocuments(query);

    res.json({
      success: true,
      data: packages,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalPackages / parseInt(limit)),
        totalPackages,
        hasNextPage: skip + packages.length < totalPackages,
        hasPrevPage: parseInt(page) > 1
      }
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

// @route   PUT /api/admin/packages/:id
// @desc    Update a package
// @access  Admin
router.put('/packages/:id', async (req, res) => {
  try {
    const package = await Package.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    res.json({
      success: true,
      message: 'Package updated successfully',
      data: package
    });

  } catch (error) {
    console.error('Error updating package:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating package',
      error: error.message
    });
  }
});

// @route   DELETE /api/admin/packages/:id
// @desc    Delete (deactivate) a package
// @access  Admin
router.delete('/packages/:id', async (req, res) => {
  try {
    const package = await Package.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    res.json({
      success: true,
      message: 'Package deactivated successfully',
      data: package
    });

  } catch (error) {
    console.error('Error deactivating package:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating package',
      error: error.message
    });
  }
});

// BOOKING MANAGEMENT ROUTES

// @route   GET /api/admin/bookings
// @desc    Get all bookings with filters
// @access  Admin
router.get('/bookings', async (req, res) => {
  try {
    const { 
      status, 
      packageId, 
      startDate, 
      endDate, 
      limit = 20, 
      page = 1,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = {};
    if (status && ['Pending', 'Approved', 'Rejected', 'Cancelled'].includes(status)) {
      query.status = status;
    }
    if (packageId) {
      query.packageId = packageId;
    }
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const bookings = await Booking.find(query)
      .populate('packageId')
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip);

    const totalBookings = await Booking.countDocuments(query);

    // Calculate statistics
    const stats = await Booking.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$totalCost' }
        }
      }
    ]);

    res.json({
      success: true,
      data: bookings,
      statistics: stats,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalBookings / parseInt(limit)),
        totalBookings,
        hasNextPage: skip + bookings.length < totalBookings,
        hasPrevPage: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message
    });
  }
});

// @route   PUT /api/admin/bookings/:id/approve
// @desc    Approve a booking
// @access  Admin
router.put('/bookings/:id/approve', [
  body('adminNotes').optional().isString()
], async (req, res) => {
  try {
    const { adminNotes = '' } = req.body;
    
    const booking = await Booking.findById(req.params.id).populate('packageId');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can be approved'
      });
    }

    booking.status = 'Approved';
    booking.approvedAt = new Date();
    booking.approvedBy = 'Admin'; // In real app, use actual admin ID
    booking.adminNotes = adminNotes;

    await booking.save();

    res.json({
      success: true,
      message: 'Booking approved successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error approving booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving booking',
      error: error.message
    });
  }
});

// @route   PUT /api/admin/bookings/:id/reject
// @desc    Reject a booking
// @access  Admin
router.put('/bookings/:id/reject', [
  body('rejectionReason').isLength({ min: 10 }).withMessage('Rejection reason must be at least 10 characters long')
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

    const { rejectionReason } = req.body;
    
    const booking = await Booking.findById(req.params.id).populate('packageId');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can be rejected'
      });
    }

    booking.status = 'Rejected';
    booking.rejectionReason = rejectionReason;
    booking.rejectedAt = new Date();
    booking.rejectedBy = req.user?.email || 'Admin'; // Assuming user info is available

    await booking.save();

    res.json({
      success: true,
      message: 'Booking rejected successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error rejecting booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting booking',
      error: error.message
    });
  }
});

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Admin
router.get('/dashboard', async (req, res) => {
  try {
    // Get booking statistics
    const bookingStats = await Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$totalCost' }
        }
      }
    ]);

    // Get recent bookings
    const recentBookings = await Booking.find()
      .populate('packageId')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get package statistics
    const packageStats = await Package.aggregate([
      {
        $group: {
          _id: '$isActive',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          status: 'Approved'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$totalCost' },
          bookings: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    res.json({
      success: true,
      data: {
        bookingStats,
        packageStats,
        recentBookings,
        monthlyRevenue,
        summary: {
          totalBookings: bookingStats.reduce((sum, stat) => sum + stat.count, 0),
          totalRevenue: bookingStats.reduce((sum, stat) => sum + (stat.totalRevenue || 0), 0),
          activePackages: packageStats.find(stat => stat._id === true)?.count || 0,
          pendingBookings: bookingStats.find(stat => stat._id === 'Pending')?.count || 0
        }
      }
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: error.message
    });
  }
});

module.exports = router;
