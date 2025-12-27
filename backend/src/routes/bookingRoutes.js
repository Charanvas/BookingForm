const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

router.post('/', auth, bookingController.createBooking);
router.get('/', auth, bookingController.getAllBookings);
router.get('/stats', auth, bookingController.getBookingStats);
router.get('/:bookingId', auth, bookingController.getBookingById);
router.put('/:bookingId', auth, bookingController.updateBooking);
router.put('/:bookingId/cancel', auth, bookingController.cancelBooking);
router.put('/:bookingId/approve', auth, checkRole('admin'), bookingController.approveBooking);

module.exports = router;