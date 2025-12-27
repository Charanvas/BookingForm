const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Booking = require('./Booking');
const User = require('./User');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  paymentNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  paymentMode: {
    type: DataTypes.ENUM('bank_transfer', 'cheque', 'dd', 'online', 'cash'),
    allowNull: false
  },
  transactionReference: {
    type: DataTypes.STRING
  },
  paymentDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },

  remarks: {
    type: DataTypes.TEXT
  },
  bookingId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'bookings',
      key: 'id'
    }
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'payments',
  timestamps: true,
  hooks: {
    beforeValidate: async (payment) => {
      if (!payment.paymentNumber) {
        const timestamp = Date.now().toString();
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        payment.paymentNumber = `PAY${timestamp}${random}`;
      }
    }
  }
});

// Associations
Payment.belongsTo(Booking, { as: 'booking', foreignKey: 'bookingId' });
Payment.belongsTo(User, { as: 'creator', foreignKey: 'createdBy' });

Booking.hasMany(Payment, { foreignKey: 'bookingId' });

module.exports = Payment;