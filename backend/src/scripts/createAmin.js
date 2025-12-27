require('dotenv').config();
const { sequelize } = require('../src/config/database');
const User = require('../src/models/User');

async function createAdmin() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database');

    const existingAdmin = await User.findOne({ 
      where: { email: 'admin@example.com' } 
    });

    if (existingAdmin) {
      console.log('⚠️  Admin already exists. Updating...');
      await existingAdmin.update({ 
        role: 'admin', 
        isApproved: true,
        isActive: true
      });
      console.log('✅ Admin updated successfully!');
    } else {
      const admin = await User.create({
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
        fullName: 'Admin User',
        mobile: '9999999999',
        isApproved: true,
        isActive: true,
        mobileVerified: true
      });
      console.log('✅ Admin user created successfully!');
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    console.log('URL: http://localhost:5173/login');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createAdmin();