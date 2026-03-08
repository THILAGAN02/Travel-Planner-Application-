const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Booking = require('../models/Booking');
const Package = require('../models/Package');
const User = require('../models/User');

// Load environment variables
dotenv.config();

const createSampleBookings = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing bookings
    await Booking.deleteMany({});
    console.log('Cleared existing bookings');

    // Get test user and admin user
    const testUser = await User.findOne({ email: 'user@travelplanner.com' });
    const adminUser = await User.findOne({ email: 'admin@travelplanner.com' });

    if (!testUser) {
      console.error('Test user not found. Please run seedUsers.js first.');
      return;
    }

    // Get some packages
    const packages = await Package.find().limit(5);
    if (packages.length === 0) {
      console.error('No packages found. Please run seedDatabase.js first.');
      return;
    }

    const sampleBookings = [
      {
        userId: testUser._id.toString(),
        packageId: packages[0]._id,
        customerDetails: {
          name: testUser.name,
          email: testUser.email,
          phone: testUser.phone || '9876543210'
        },
        duration: '2D1N',
        pickup: 'Coimbatore Railway Station',
        drop: 'Coimbatore Railway Station',
        transport: 'Car',
        numberOfPersons: 2,
        travelDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        costBreakdown: {
          baseCost: 7000,
          durationCost: 3000,
          transportCost: 7000,
          pickupDropExtra: 0,
          pickupCost: 0,
          dropCost: 0,
          foodCost: 0,
          stayCost: 0,
          activitiesCost: 0,
          miscCost: 0
        },
        totalCost: 17000,
        bookingType: 'Book Now',
        status: 'Pending',
        bookingReference: 'TRV' + Math.random().toString(36).substr(2, 6).toUpperCase()
      },
      {
        userId: testUser._id.toString(),
        packageId: packages[1]._id,
        customerDetails: {
          name: testUser.name,
          email: testUser.email,
          phone: testUser.phone || '9876543210'
        },
        duration: '3D2N',
        pickup: 'Madurai Railway Station',
        drop: 'Madurai Airport',
        transport: 'Van',
        numberOfPersons: 4,
        travelDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        costBreakdown: {
          baseCost: 14000,
          durationCost: 12000,
          transportCost: 16800,
          pickupDropExtra: 600,
          pickupCost: 0,
          dropCost: 600,
          foodCost: 2000,
          stayCost: 0,
          activitiesCost: 1000,
          miscCost: 0
        },
        totalCost: 46400,
        bookingType: 'Advanced Book',
        status: 'Approved',
        bookingReference: 'TRV' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        approvedAt: new Date(),
        approvedBy: 'admin@travelplanner.com',
        adminNotes: 'Booking approved. Have a great trip!'
      },
      {
        userId: testUser._id.toString(),
        packageId: packages[2]._id,
        customerDetails: {
          name: testUser.name,
          email: testUser.email,
          phone: testUser.phone || '9876543210'
        },
        duration: '1D1N',
        pickup: 'Cochin Airport',
        drop: 'Ernakulam Station',
        transport: 'Car',
        numberOfPersons: 2,
        travelDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago (past booking)
        costBreakdown: {
          baseCost: 6000,
          durationCost: 0,
          transportCost: 6000,
          pickupDropExtra: 400,
          pickupCost: 0,
          dropCost: 400,
          foodCost: 0,
          stayCost: 0,
          activitiesCost: 0,
          miscCost: 0
        },
        totalCost: 12400,
        bookingType: 'Book Now',
        status: 'Rejected',
        bookingReference: 'TRV' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        rejectedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        rejectedBy: 'admin@travelplanner.com',
        rejectionReason: 'Unfortunately, the selected travel date conflicts with local festival dates and accommodation is not available. Please choose alternative dates.'
      },
      {
        userId: testUser._id.toString(),
        packageId: packages[3]._id,
        customerDetails: {
          name: testUser.name,
          email: testUser.email,
          phone: testUser.phone || '9876543210'
        },
        duration: '4D3N',
        pickup: 'Dabolim Airport',
        drop: 'Panaji',
        transport: 'Car',
        numberOfPersons: 2,
        travelDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        costBreakdown: {
          baseCost: 10000,
          durationCost: 9000,
          transportCost: 12000,
          pickupDropExtra: 400,
          pickupCost: 0,
          dropCost: 400,
          foodCost: 3000,
          stayCost: 5000,
          activitiesCost: 2000,
          miscCost: 500
        },
        totalCost: 41900,
        bookingType: 'Advanced Book',
        status: 'Pending',
        bookingReference: 'TRV' + Math.random().toString(36).substr(2, 6).toUpperCase()
      }
    ];

    // Create bookings
    const createdBookings = await Booking.insertMany(sampleBookings);
    
    console.log(`\n✅ Created ${createdBookings.length} sample bookings:`);
    createdBookings.forEach((booking, index) => {
      console.log(`${index + 1}. ${booking.bookingReference} - ${booking.packageId} - ${booking.status}`);
    });

    console.log('\n🎉 Sample bookings created successfully!');
    console.log(`📊 Bookings for user: ${testUser.email}`);
    console.log(`📅 Travel dates range from past to future`);
    console.log(`📋 Status distribution: Pending, Approved, Rejected`);

  } catch (error) {
    console.error('Error creating sample bookings:', error);
  } finally {
    await mongoose.connection.close();
    console.log('📡 Database connection closed');
  }
};

// Run the seeding
createSampleBookings();
