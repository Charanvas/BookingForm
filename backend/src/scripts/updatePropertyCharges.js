const { sequelize } = require('../config/database');

async function updatePropertyCharges() {
  try {
    console.log('Updating property charges to per sqft basis...');
    
    // Add new per sqft columns
    await sequelize.query(`
      ALTER TABLE properties 
      ADD COLUMN IF NOT EXISTS "floorRiseChargesPerSqft" DECIMAL(12,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS "facingChargesPerSqft" DECIMAL(12,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS "premiumViewChargesPerSqft" DECIMAL(12,2) DEFAULT 0
    `);

    // Convert existing flat charges to per sqft (if any properties exist)
    await sequelize.query(`
      UPDATE properties 
      SET 
        "floorRiseChargesPerSqft" = CASE 
          WHEN "saleableArea" > 0 THEN "floorRiseCharges" / "saleableArea"
          ELSE 0 
        END,
        "facingChargesPerSqft" = CASE 
          WHEN "saleableArea" > 0 THEN "facingCharges" / "saleableArea"
          ELSE 0 
        END,
        "premiumViewChargesPerSqft" = CASE 
          WHEN "saleableArea" > 0 THEN "premiumViewCharges" / "saleableArea"
          ELSE 0 
        END
      WHERE "saleableArea" > 0
    `);

    // Drop old columns
    await sequelize.query(`
      ALTER TABLE properties 
      DROP COLUMN IF EXISTS "floorRiseCharges",
      DROP COLUMN IF EXISTS "facingCharges",
      DROP COLUMN IF EXISTS "premiumViewCharges"
    `);

    console.log('Property charges updated successfully to per sqft basis');
    process.exit(0);
  } catch (error) {
    console.error('Error updating property charges:', error);
    process.exit(1);
  }
}

updatePropertyCharges();