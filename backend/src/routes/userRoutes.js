const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

router.get('/pending', auth, checkRole('admin'), userController.getPendingUsers);
router.get('/all', auth, checkRole('admin'), userController.getAllUsers);
router.get('/channel-partners', auth, userController.getChannelPartners);
router.get('/staff', auth, userController.getStaffMembers);
router.put('/approve/:userId', auth, checkRole('admin'), userController.approveUser);
router.put('/reject/:userId', auth, checkRole('admin'), userController.rejectUser);
router.put('/profile', auth, userController.updateProfile);

module.exports = router;