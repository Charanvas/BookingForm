require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

async function createFreshAdmin() {
  const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || ''
  });

  try {
    console.log('🔧 Creating fresh admin user...\n');

    // Generate hash
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);

    console.log('Password hash generated:');
    console.log('Preview:', hash.substring(0, 30) + '...');
    console.log('Length:', hash.length);
    
    // Test the hash immediately
    const testMatch = await bcrypt.compare('admin123', hash);
    console.log('Hash test:', testMatch ? '✅ VALID' : '❌ INVALID');

    if (!testMatch) {
      throw new Error('Generated hash is invalid!');
    }

    // Insert
    const result = await pool.query(
      `INSERT INTO users (
        id, email, password, role, "fullName", mobile,
        "isApproved", "isActive", "mobileVerified",
        "createdAt", "updatedAt"
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()
      ) RETURNING id, email, role`,
      [
        'admin@example.com',
        hash,
        'admin',
        'System Admin',
        '9999999999',
        true,
        true,
        true
      ]
    );

    console.log('\n✅ Admin created successfully!');
    console.log('User ID:', result.rows[0].id);
    console.log('Email:', result.rows[0].email);
    console.log('Role:', result.rows[0].role);

    // Verify we can read it back
    const verify = await pool.query(
      'SELECT email, password FROM users WHERE email = $1',
      ['admin@example.com']
    );

    const dbMatch = await bcrypt.compare('admin123', verify.rows[0].password);
    console.log('\nVerification from DB:', dbMatch ? '✅ WORKS' : '❌ FAILS');

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔐 Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:    admin@example.com');
    console.log('Password: admin123');
    console.log('URL:      http://localhost:5173/login');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
    process.exit(1);
  }
}

createFreshAdmin();