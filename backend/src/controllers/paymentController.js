const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Property = require('../models/Property');

const paymentController = {
  // Create payment
  createPayment: async (req, res) => {
    try {
      const { bookingId, amount, paymentMode, transactionReference, paymentDate, remarks } = req.body;
      const userId = req.user.id;

      // Verify booking exists
      const booking = await Booking.findByPk(bookingId);
      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      const payment = await Payment.create({
        bookingId,
        amount,
        paymentMode,
        transactionReference,
        paymentDate,
        remarks,
        createdBy: userId
      });

      const paymentWithDetails = await Payment.findByPk(payment.id, {
        include: [
          { model: Booking, as: 'booking' },
          { model: User, as: 'creator', attributes: ['id', 'fullName', 'email'] }
        ]
      });

      res.status(201).json({
        message: 'Payment recorded successfully',
        payment: paymentWithDetails
      });
    } catch (error) {
      console.error('Create payment error:', error);
      res.status(500).json({ error: 'Failed to create payment' });
    }
  },

  // Get payments for a booking
  getBookingPayments: async (req, res) => {
    try {
      const { bookingId } = req.params;

      // Get booking details for initial payment
      const booking = await Booking.findByPk(bookingId);
      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      // Get additional payments
      const additionalPayments = await Payment.findAll({
        where: { bookingId },
        include: [
          { model: User, as: 'creator', attributes: ['id', 'fullName', 'email'] }
        ],
        order: [['paymentDate', 'DESC']]
      });

      // Create initial booking payment entry
      const initialPayment = {
        id: 'initial',
        paymentNumber: booking.bookingNumber,
        amount: booking.bookingAmount,
        paymentMode: booking.paymentMode,
        transactionReference: booking.transactionReference,
        paymentDate: booking.createdAt.toISOString().split('T')[0],
        remarks: 'Initial booking amount',
        createdAt: booking.createdAt,
        creator: {
          id: booking.userId,
          fullName: 'System',
          email: ''
        }
      };

      // Combine initial payment with additional payments
      const allPayments = [initialPayment, ...additionalPayments];
      
      // Sort by payment date
      allPayments.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));

      // Calculate total paid
      const totalPaid = parseFloat(booking.bookingAmount) + 
                       additionalPayments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);

      res.json({
        payments: allPayments,
        summary: {
          totalPaid,
          totalRecords: allPayments.length
        }
      });
    } catch (error) {
      console.error('Get booking payments error:', error);
      res.status(500).json({ error: 'Failed to fetch payments' });
    }
  },

  // Get all payments (Admin only)
  getAllPayments: async (req, res) => {
    try {
      const { bookingId, page = 1, limit = 10 } = req.query;
      const where = {};

      if (bookingId) where.bookingId = bookingId;

      const offset = (page - 1) * limit;

      const { count, rows: payments } = await Payment.findAndCountAll({
        where,
        include: [
          {
            model: Booking,
            as: 'booking',
            include: [
              { model: Property, as: 'property' },
              { model: User, as: 'user', attributes: ['id', 'fullName', 'email'] }
            ]
          },
          { model: User, as: 'creator', attributes: ['id', 'fullName', 'email'] }
        ],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset
      });

      res.json({
        payments,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('Get all payments error:', error);
      res.status(500).json({ error: 'Failed to fetch payments' });
    }
  }
};
module.exports = paymentController;