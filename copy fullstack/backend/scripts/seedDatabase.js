const mongoose = require('mongoose');
const Package = require('../models/Package');
require('dotenv').config();

// Import the packages array from seedData.js
const { samplePackages } = require('./seedData');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing packages
    await Package.deleteMany({});
    console.log('Cleared existing packages');

    // Insert new packages
    const packages = await Package.insertMany(samplePackages);
    console.log(`✅ Successfully seeded ${packages.length} packages`);

    // Close connection
    await mongoose.connection.close();
    console.log('Database connection closed');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
