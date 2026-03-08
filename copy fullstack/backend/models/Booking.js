const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: [true, 'User ID is required']
  },
  packageId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Package',
    required: [true, 'Package ID is required']
  },
  customerDetails: {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Customer email is required'],
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      required: [true, 'Customer phone is required'],
      trim: true
    }
  },
  duration: {
    type: String,
    required: [true, 'Duration is required']
  },
  pickup: {
    type: String,
    required: [true, 'Pickup location is required'],
    trim: true
  },
  drop: {
    type: String,
    required: [true, 'Drop location is required'],
    trim: true
  },
  transport: {
    type: String,
    required: [true, 'Transport type is required'],
    enum: ['Car', 'Van', 'Bus', 'Bike']
  },
  numberOfPersons: {
    type: Number,
    required: [true, 'Number of persons is required'],
    min: [1, 'At least 1 person is required'],
    max: [50, 'Maximum 50 persons allowed']
  },
  travelDate: {
    type: Date,
    required: [true, 'Travel date is required']
  },
  costBreakdown: {
    baseCost: {
      type: Number,
      required: true,
      min: 0
    },
    durationCost: {
      type: Number,
      default: 0,
      min: 0
    },
    transportCost: {
      type: Number,
      default: 0,
      min: 0
    },
    pickupDropExtra: {
      type: Number,
      default: 0,
      min: 0
    },
    foodCost: {
      type: Number,
      default: 0,
      min: 0
    },
    stayCost: {
      type: Number,
      default: 0,
      min: 0
    },
    activitiesCost: {
      type: Number,
      default: 0,
      min: 0
    },
    miscCost: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  totalCost: {
    type: Number,
    required: [true, 'Total cost is required'],
    min: [0, 'Total cost cannot be negative']
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
    default: 'Pending'
  },
  bookingType: {
    type: String,
    enum: ['Book Now', 'Advanced Book'],
    required: [true, 'Booking type is required']
  },
  specialRequests: {
    type: String,
    default: ''
  },
  adminNotes: {
    type: String,
    default: ''
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  rejectedAt: {
    type: Date
  },
  rejectedBy: {
    type: String
  },
  approvedAt: {
    type: Date
  },
  approvedBy: {
    type: String
  }
}, {
  timestamps: true
});

// Index for better query performance
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ packageId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ travelDate: 1 });

// Virtual for booking reference number
bookingSchema.virtual('bookingReference').get(function() {
  return `TP${this._id.toString().slice(-8).toUpperCase()}`;
});

// Ensure virtual fields are serialized
bookingSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Booking', bookingSchema);
