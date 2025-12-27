const { sequelize } = require('../config/database');

async function removePaymentStatusColumn() {
  try {
    // Check if status column exists
    const [results] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'payments' AND column_name = 'status'
    `);

    if (results.length > 0) {
      console.log('Removing status column from payments table...');
      await sequelize.query('ALTER TABLE payments DROP COLUMN IF EXISTS status');
      console.log('Status column removed successfully');
    } else {
      console.log('Status column does not exist in payments table');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error removing status column:', error);
    process.exit(1);
  }
}

removePaymentStatusColumn();