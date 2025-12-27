const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

router.post('/', auth, paymentController.createPayment);
router.get('/booking/:bookingId', auth, paymentController.getBookingPayments);
router.get('/', auth, checkRole('admin'), paymentController.getAllPayments);

module.exports = router;