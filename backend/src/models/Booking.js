const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const Property = require('./Property');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  bookingNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  
  // Applicant Information
  applicantTitle: {
    type: DataTypes.STRING,
    allowNull: false
  },
  applicantFullName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  applicantParentSpouseName: {
    type: DataTypes.STRING
  },
  applicantDOB: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  applicantAge: {
    type: DataTypes.INTEGER
  },
  applicantMobile: {
    type: DataTypes.STRING,
    allowNull: false
  },
  applicantAlternateMobile: {
    type: DataTypes.STRING
  },
  applicantEmail: {
    type: DataTypes.STRING,
    allowNull: false
  },
  applicantAlternateEmail: {
    type: DataTypes.STRING
  },
  applicantPAN: {
    type: DataTypes.STRING,
    allowNull: false
  },
  applicantAadhaar: {
    type: DataTypes.STRING,
    allowNull: false
  },
  applicantOccupationType: {
    type: DataTypes.STRING
  },
  applicantOrganization: {
    type: DataTypes.STRING
  },
  applicantDesignation: {
    type: DataTypes.STRING
  },
  applicantAddress: {
    type: DataTypes.JSONB,
    allowNull: false
  },
  
  // Co-Applicant Information (Optional)
  coApplicant: {
    type: DataTypes.JSONB
  },
  
  // Pricing Details
  basePrice: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  floorRiseCharges: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  facingCharges: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  premiumViewCharges: {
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
  totalSaleConsideration: {
    type: DataTypes.DECIMAL(14, 2),
    allowNull: false
  },
  
  // Payment Information
  bookingAmount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  paymentMode: {
    type: DataTypes.STRING,
    allowNull: false
  },
  transactionReference: {
    type: DataTypes.STRING
  },
  remainingAmount: {
    type: DataTypes.DECIMAL(14, 2)
  },
  dueDate: {
    type: DataTypes.DATEONLY
  },
  
  // Finance Details
  financeMode: {
    type: DataTypes.ENUM('own_funds', 'home_loan', 'both'),
    allowNull: false
  },
  preferredBank: {
    type: DataTypes.STRING
  },
  purchasePurpose: {
    type: DataTypes.ENUM('own_use', 'investment', 'other'),
    allowNull: false
  },
  
  // Source Information
  marketingSource: {
    type: DataTypes.STRING
  },
  referralDetails: {
    type: DataTypes.TEXT
  },
  channelPartnerName: {
    type: DataTypes.STRING
  },
  channelPartnerReraId: {
    type: DataTypes.STRING
  },
  
  // Legal & Compliance
  termsAccepted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  gstAcknowledged: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  tdsAcknowledged: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  cancellationPolicyAccepted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  maintenanceChargesAcknowledged: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  
  // Signatures
  applicantSignature: {
    type: DataTypes.TEXT
  },
  coApplicantSignature: {
    type: DataTypes.TEXT
  },
  signatureDate: {
    type: DataTypes.DATEONLY
  },
  signaturePlace: {
    type: DataTypes.STRING
  },
  
  // Status
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled'),
    defaultValue: 'pending'
  },
  
  // Foreign Keys
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  propertyId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'properties',
      key: 'id'
    }
  },
  channelPartnerId: {
    type: DataTypes.UUID,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'bookings',
  timestamps: true,
  hooks: {
    beforeValidate: async (booking) => {
      // Generate booking number if not exists
      if (!booking.bookingNumber) {
        const timestamp = Date.now().toString();
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        booking.bookingNumber = `BK${timestamp}${random}`;
      }
      
      // Calculate age from DOB
      if (booking.applicantDOB && !booking.applicantAge) {
        const today = new Date();
        const birthDate = new Date(booking.applicantDOB);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        booking.applicantAge = age;
      }
    }
  }
});

// Associations
Booking.belongsTo(User, { as: 'user', foreignKey: 'userId' });
Booking.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
Booking.belongsTo(User, { as: 'channelPartner', foreignKey: 'channelPartnerId' });

User.hasMany(Booking, { foreignKey: 'userId' });
Property.hasMany(Booking, { foreignKey: 'propertyId' });

module.exports = Booking;