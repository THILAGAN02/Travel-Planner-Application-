const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

// Load environment variables
dotenv.config();

const defaultUsers = [
  {
    name: 'Admin User',
    email: 'admin@travelplanner.com',
    password: 'admin123',
    role: 'admin',
    phone: '9876543210',
    preferences: {
      notifications: true,
      newsletter: true
    }
  },
  {
    name: 'Test User',
    email: 'user@travelplanner.com',
    password: 'user123',
    role: 'user',
    phone: '9876543211',
    preferences: {
      notifications: true,
      newsletter: false
    }
  },
  {
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: 'password123',
    role: 'user',
    phone: '9876543212',
    preferences: {
      notifications: false,
      newsletter: true
    }
  },
  {
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    password: 'password123',
    role: 'user',
    phone: '9876543213',
    preferences: {
      notifications: true,
      newsletter: true
    }
  }
];

const seedUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing users (optional - comment out if you want to keep existing users)
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Create default users
    const createdUsers = [];
    
    for (const userData of defaultUsers) {
      try {
        // Check if user already exists
        const existingUser = await User.findByEmail(userData.email);
        if (existingUser) {
          console.log(`User ${userData.email} already exists, skipping...`);
          continue;
        }

        // Create new user
        const user = new User(userData);
        await user.save();
        createdUsers.push(user);
        
        console.log(`✅ Created ${userData.role}: ${userData.name} (${userData.email})`);
      } catch (error) {
        console.error(`❌ Failed to create user ${userData.email}:`, error.message);
      }
    }

    console.log('\n🎉 User seeding completed successfully!');
    console.log(`📊 Created ${createdUsers.length} users\n`);

    // Display login credentials
    console.log('🔐 Default Login Credentials:');
    console.log('================================');
    console.log('👑 ADMIN ACCOUNT:');
    console.log('   Email: admin@travelplanner.com');
    console.log('   Password: admin123');
    console.log('   Role: admin');
    console.log('');
    console.log('👤 TEST USER ACCOUNT:');
    console.log('   Email: user@travelplanner.com');
    console.log('   Password: user123');
    console.log('   Role: user');
    console.log('');
    console.log('👥 ADDITIONAL TEST USERS:');
    console.log('   Email: john.doe@example.com');
    console.log('   Password: password123');
    console.log('   Role: user');
    console.log('');
    console.log('   Email: jane.smith@example.com');
    console.log('   Password: password123');
    console.log('   Role: user');
    console.log('================================\n');

    // Display user statistics
    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    console.log('📈 User Statistics:');
    userStats.forEach(stat => {
      console.log(`   ${stat._id}: ${stat.count} user${stat.count > 1 ? 's' : ''}`);
    });

    console.log('\n🚀 You can now use these credentials to test the authentication system!');

  } catch (error) {
    console.error('❌ Error seeding users:', error);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('\n📡 Database connection closed');
  }
};

// Run the seeding function
seedUsers();
