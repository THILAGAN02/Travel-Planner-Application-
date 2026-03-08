const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Package name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Package description is required']
  },
  durationOptions: [{
    type: String,
    required: true
  }],
  baseCost: {
    type: Number,
    required: [true, 'Base cost is required'],
    min: [0, 'Base cost cannot be negative']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  coordinates: {
    latitude: {
      type: Number,
      default: 20.5937 // Default to India center
    },
    longitude: {
      type: Number,
      default: 78.9629 // Default to India center
    }
  },
  attractions: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    type: {
      type: String,
      enum: ['Beach', 'Temple', 'Fort', 'Museum', 'Park', 'Market', 'Restaurant', 'Viewpoint', 'Other'],
      default: 'Other'
    },
    lat: Number,
    lng: Number
  }],
  travelPlan: {
    type: String,
    required: [true, 'Travel plan is required']
  },
  vehicles: [{
    type: String,
    required: true
  }],
  stayDetails: {
    type: String,
    required: [true, 'Stay details are required']
  },
  imageUrl: {
    type: String,
    default: ''
  },
  highlights: [{
    type: String
  }],
  inclusions: [{
    type: String
  }],
  exclusions: [{
    type: String
  }],
  durationCosts: {
    type: Object,
    default: {}
  },
  transportMultipliers: {
    type: Map,
    of: Number,
    default: new Map([
      ['Car', 1.0],
      ['Van', 1.2],
      ['Bus', 0.8],
      ['Bike', 0.6]
    ])
  },
  pickupDropExtra: {
    type: Number,
    default: 0,
    min: 0
  },
  pickupPoints: [{
    name: {
      type: String,
      required: true
    },
    extraCost: {
      type: Number,
      default: 0,
      min: 0
    }
  }],
  dropPoints: [{
    name: {
      type: String,
      required: true
    },
    extraCost: {
      type: Number,
      default: 0,
      min: 0
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better search performance
packageSchema.index({ name: 1, location: 1 });
packageSchema.index({ isActive: 1 });

module.exports = mongoose.model('Package', packageSchema);
