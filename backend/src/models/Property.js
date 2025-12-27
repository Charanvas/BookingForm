const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Property = sequelize.define('Property', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  projectName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  tower: {
    type: DataTypes.STRING,
    allowNull: false
  },
  block: {
    type: DataTypes.STRING
  },
  floor: {
    type: DataTypes.STRING,
    allowNull: false
  },
  apartmentNo: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  facing: {
    type: DataTypes.STRING,
    allowNull: false
  },
  saleableArea: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  carpetArea: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  balconyArea: {
    type: DataTypes.DECIMAL(10, 2)
  },
  utilityArea: {
    type: DataTypes.DECIMAL(10, 2)
  },
  commonArea: {
    type: DataTypes.DECIMAL(10, 2)
  },
  carParkingCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  basePricePerSqft: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  floorRiseChargesPerSqft: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  facingChargesPerSqft: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  premiumViewChargesPerSqft: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  amenitiesCharges: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  clubMembership: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  legalCharges: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  amenitiesChargesPerSqft: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  clubMembershipPerSqft: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  legalChargesPerSqft: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('available', 'booked', 'sold', 'blocked'),
    defaultValue: 'available'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'properties',
  timestamps: true
});

module.exports = Property;