const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');
const Payment = require('../models/Payment');
const emailService = require('../services/emailService');
const { Op } = require('sequelize');

const bookingController = {
  // Create booking
  createBooking: async (req, res) => {
    try {
      const userId = req.user.id;
      const bookingData = { ...req.body, userId };

      console.log('📝 Creating booking with data:', JSON.stringify(bookingData, null, 2));

      // Validate required fields
      if (!bookingData.propertyId || bookingData.propertyId === '') {
        return res.status(400).json({ error: 'Property selection is required' });
      }

      if (!bookingData.applicantFullName) {
        return res.status(400).json({ error: 'Applicant name is required' });
      }

      if (!bookingData.applicantEmail) {
        return res.status(400).json({ error: 'Applicant email is required' });
      }

      if (!bookingData.applicantMobile) {
        return res.status(400).json({ error: 'Applicant mobile is required' });
      }

      if (!bookingData.bookingAmount || parseFloat(bookingData.bookingAmount) <= 0) {
        return res.status(400).json({ error: 'Valid booking amount is required' });
      }

      // Validate property availability
      const property = await Property.findByPk(bookingData.propertyId);
      if (!property) {
        return res.status(404).json({ error: 'Property not found' });
      }

      if (property.status !== 'available') {
        return res.status(400).json({ error: 'Property is not available for booking' });
      }

      // Calculate remaining amount
      const totalSale = parseFloat(bookingData.totalSaleConsideration) || 0;
      const booking = parseFloat(bookingData.bookingAmount) || 0;
      bookingData.remainingAmount = totalSale - booking;

      // Ensure all required fields have values with proper defaults
      const processedData = {
        userId: bookingData.userId,
        propertyId: bookingData.propertyId,
        
        // Applicant Information
        applicantTitle: bookingData.applicantTitle || 'Mr',
        applicantFullName: bookingData.applicantFullName,
        applicantParentSpouseName: bookingData.applicantParentSpouseName || null,
        applicantDOB: bookingData.applicantDOB,
        applicantMobile: bookingData.applicantMobile,
        applicantAlternateMobile: bookingData.applicantAlternateMobile || null,
        applicantEmail: bookingData.applicantEmail,
        applicantAlternateEmail: bookingData.applicantAlternateEmail || null,
        applicantPAN: bookingData.applicantPAN,
        applicantAadhaar: bookingData.applicantAadhaar,
        applicantOccupationType: bookingData.applicantOccupationType || null,
        applicantOrganization: bookingData.applicantOrganization || null,
        applicantDesignation: bookingData.applicantDesignation || null,
        applicantAddress: bookingData.applicantAddress,

        // Co-applicant (if exists)
        coApplicant: bookingData.coApplicant || null,

        // Pricing
        basePrice: parseFloat(bookingData.basePrice) || 0,
        floorRiseCharges: parseFloat(bookingData.floorRiseCharges) || 0,
        facingCharges: parseFloat(bookingData.facingCharges) || 0,
        premiumViewCharges: parseFloat(bookingData.premiumViewCharges) || 0,
        amenitiesCharges: parseFloat(bookingData.amenitiesCharges) || 0,
        clubMembership: parseFloat(bookingData.clubMembership) || 0,
        legalCharges: parseFloat(bookingData.legalCharges) || 0,
        totalSaleConsideration: parseFloat(bookingData.totalSaleConsideration) || 0,

        // Payment
        bookingAmount: parseFloat(bookingData.bookingAmount),
        paymentMode: bookingData.paymentMode || 'bank_transfer',
        transactionReference: bookingData.transactionReference || null,
        remainingAmount: bookingData.remainingAmount,
        dueDate: bookingData.dueDate || null,

        // Finance
        financeMode: bookingData.financeMode || 'own_funds',
        preferredBank: bookingData.preferredBank || null,
        purchasePurpose: bookingData.purchasePurpose || 'own_use',

        // Source
        marketingSource: bookingData.marketingSource || null,
        referralDetails: bookingData.referralDetails || null,
        channelPartnerId: bookingData.channelPartnerId || null,
        channelPartnerReraId: bookingData.channelPartnerReraId || null,

        // Legal
        termsAccepted: bookingData.termsAccepted || false,
        gstAcknowledged: bookingData.gstAcknowledged || false,
        tdsAcknowledged: bookingData.tdsAcknowledged || false,
        cancellationPolicyAccepted: bookingData.cancellationPolicyAccepted || false,
        maintenanceChargesAcknowledged: bookingData.maintenanceChargesAcknowledged || false,

        // Signature
        applicantSignature: bookingData.applicantSignature || 'digital_signature',
        coApplicantSignature: bookingData.coApplicantSignature || null,
        signatureDate: bookingData.signatureDate || new Date().toISOString().split('T')[0],
        signaturePlace: bookingData.signaturePlace || null
      };

      console.log('✅ Processed booking data:', JSON.stringify(processedData, null, 2));

      // Create booking
      const newBooking = await Booking.create(processedData);

      // Update property status
      await property.update({ status: 'booked' });

      // Fetch complete booking details
      const completeBooking = await Booking.findByPk(newBooking.id, {
        include: [
          { model: User, as: 'user', attributes: ['id', 'fullName', 'email'] },
          { model: Property, as: 'property' },
          { model: User, as: 'channelPartner', attributes: ['id', 'fullName', 'email'] }
        ]
      });

      // Send booking confirmation email (non-blocking)
      if (processedData.applicantEmail) {
        emailService.sendBookingConfirmation(
          processedData.applicantEmail,
          {
            bookingNumber: newBooking.bookingNumber,
            applicantFullName: processedData.applicantFullName,
            propertyDetails: `${property.projectName}, ${property.tower}, ${property.apartmentNo}`,
            bookingAmount: processedData.bookingAmount
          }
        ).catch(err => console.error('Email error:', err));
      }

      res.status(201).json({
        message: 'Booking created successfully',
        booking: completeBooking
      });
    } catch (error) {
      console.error('❌ Create booking error:', error);
      console.error('Error details:', error.message);
      console.error('Error stack:', error.stack);

      // Detailed error response in development
      if (process.env.NODE_ENV === 'development') {
        return res.status(500).json({
          error: 'Failed to create booking',
          details: error.message,
          stack: error.stack
        });
      }

      res.status(500).json({ error: 'Failed to create booking' });
    }
  },

  // Get all bookings (role-based)
  getAllBookings: async (req, res) => {
    try {
      const { role, id: userId } = req.user;
      const { status, search } = req.query;

      let where = {};

      // Role-based filtering
      if (role === 'user') {
        where.userId = userId;
      } else if (role === 'channel_partner') {
        where.channelPartnerId = userId;
      }
      // Admin can see all bookings

      if (status) where.status = status;

      if (search) {
        where[Op.or] = [
          { bookingNumber: { [Op.iLike]: `%${search}%` } },
          { applicantFullName: { [Op.iLike]: `%${search}%` } },
          { applicantEmail: { [Op.iLike]: `%${search}%` } },
          { applicantMobile: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const bookings = await Booking.findAll({
        where,
        include: [
          { model: User, as: 'user', attributes: ['id', 'fullName', 'email'] },
          { model: Property, as: 'property' },
          { model: User, as: 'channelPartner', attributes: ['id', 'fullName', 'email'] }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json({ bookings });
    } catch (error) {
      console.error('Get bookings error:', error);
      res.status(500).json({ error: 'Failed to fetch bookings' });
    }
  },

  // Get booking by ID
  getBookingById: async (req, res) => {
    try {
      const { bookingId } = req.params;
      const { role, id: userId } = req.user;

      const booking = await Booking.findByPk(bookingId, {
        include: [
          { model: User, as: 'user', attributes: ['id', 'fullName', 'email', 'mobile'] },
          { model: Property, as: 'property' },
          { model: User, as: 'channelPartner', attributes: ['id', 'fullName', 'email', 'mobile'] },
          { model: Payment, foreignKey: 'bookingId' }
        ]
      });

      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      // Check authorization
      if (role === 'user' && booking.userId !== userId) {
        return res.status(403).json({ error: 'Unauthorized to view this booking' });
      }

      if (role === 'channel_partner' && booking.channelPartnerId !== userId) {
        return res.status(403).json({ error: 'Unauthorized to view this booking' });
      }

      res.json({ booking });
    } catch (error) {
      console.error('Get booking error:', error);
      res.status(500).json({ error: 'Failed to fetch booking' });
    }
  },

  // Update booking
  updateBooking: async (req, res) => {
    try {
      const { bookingId } = req.params;
      const { role, id: userId } = req.user;

      const booking = await Booking.findByPk(bookingId);
      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      // Check authorization
      if (role === 'user' && booking.userId !== userId) {
        return res.status(403).json({ error: 'Unauthorized to update this booking' });
      }

      // Users cannot update approved/completed bookings
      if (role !== 'admin' && ['approved', 'completed'].includes(booking.status)) {
        return res.status(400).json({
          error: 'Cannot update approved or completed booking'
        });
      }

      await booking.update(req.body);

      const updatedBooking = await Booking.findByPk(bookingId, {
        include: [
          { model: User, as: 'user', attributes: ['id', 'fullName', 'email'] },
          { model: Property, as: 'property' },
          { model: User, as: 'channelPartner', attributes: ['id', 'fullName', 'email'] }
        ]
      });

      res.json({
        message: 'Booking updated successfully',
        booking: updatedBooking
      });
    } catch (error) {
      console.error('Update booking error:', error);
      res.status(500).json({ error: 'Failed to update booking' });
    }
  },

  // Cancel booking
  cancelBooking: async (req, res) => {
    try {
      const { bookingId } = req.params;
      const { role, id: userId } = req.user;

      const booking = await Booking.findByPk(bookingId, {
        include: [{ model: Property, as: 'property' }]
      });

      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      // Check authorization
      if (role === 'user' && booking.userId !== userId) {
        return res.status(403).json({ error: 'Unauthorized to cancel this booking' });
      }

      if (booking.status === 'cancelled') {
        return res.status(400).json({ error: 'Booking already cancelled' });
      }

      if (booking.status === 'completed') {
        return res.status(400).json({ error: 'Cannot cancel completed booking' });
      }

      // Update booking status
      await booking.update({ status: 'cancelled' });

      // Update property status back to available
      await booking.property.update({ status: 'available' });

      res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
      console.error('Cancel booking error:', error);
      res.status(500).json({ error: 'Failed to cancel booking' });
    }
  },

  // Approve booking (Admin only)
  approveBooking: async (req, res) => {
    try {
      const { bookingId } = req.params;

      const booking = await Booking.findByPk(bookingId);
      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      await booking.update({ status: 'approved' });

      res.json({
        message: 'Booking approved successfully',
        booking
      });
    } catch (error) {
      console.error('Approve booking error:', error);
      res.status(500).json({ error: 'Failed to approve booking' });
    }
  },

  // Get booking statistics
  getBookingStats: async (req, res) => {
    try {
      const { role, id: userId } = req.user;

      let where = {};
      if (role === 'user') {
        where.userId = userId;
      } else if (role === 'channel_partner') {
        where.channelPartnerId = userId;
      }

      const stats = {
        total: await Booking.count({ where }),
        pending: await Booking.count({ where: { ...where, status: 'pending' } }),
        approved: await Booking.count({ where: { ...where, status: 'approved' } }),
        completed: await Booking.count({ where: { ...where, status: 'completed' } }),
        cancelled: await Booking.count({ where: { ...where, status: 'cancelled' } })
      };

      res.json({ stats });
    } catch (error) {
      console.error('Get booking stats error:', error);
      res.status(500).json({ error: 'Failed to fetch booking statistics' });
    }
  }
};

module.exports = bookingController;