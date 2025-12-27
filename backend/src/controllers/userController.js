const User = require('../models/User');
const emailService = require('../services/emailService');

const userController = {
  // Get all pending users (Admin only)
  getPendingUsers: async (req, res) => {
    try {
      const users = await User.findAll({
        where: { isApproved: false, role: ['user', 'channel_partner', 'staff'] },
        attributes: { exclude: ['password', 'otp'] }
      });

      res.json({ users });
    } catch (error) {
      console.error('Get pending users error:', error);
      res.status(500).json({ error: 'Failed to fetch pending users' });
    }
  },

  // Get all users (Admin only)
  getAllUsers: async (req, res) => {
    try {
      const { role, isApproved, search } = req.query;
      const where = {};

      if (role) where.role = role;
      if (isApproved !== undefined) where.isApproved = isApproved === 'true';

      const users = await User.findAll({
        where,
        attributes: { exclude: ['password', 'otp'] },
        order: [['createdAt', 'DESC']]
      });

      res.json({ users });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  },

  // Approve user (Admin only)
  approveUser: async (req, res) => {
    try {
      const { userId } = req.params;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      await user.update({ isApproved: true });

      // Send approval email
      await emailService.sendApprovalEmail(user.email, user.fullName);

      res.json({ 
        message: 'User approved successfully',
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          isApproved: user.isApproved
        }
      });
    } catch (error) {
      console.error('Approve user error:', error);
      res.status(500).json({ error: 'Failed to approve user' });
    }
  },

  // Reject user (Admin only)
  rejectUser: async (req, res) => {
    try {
      const { userId } = req.params;

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      await user.update({ isActive: false });

      res.json({ message: 'User rejected successfully' });
    } catch (error) {
      console.error('Reject user error:', error);
      res.status(500).json({ error: 'Failed to reject user' });
    }
  },

  // Get staff members list
  getStaffMembers: async (req, res) => {
    try {
      const staffMembers = await User.findAll({
        where: { 
          role: 'staff', 
          isApproved: true,
          isActive: true
        },
        attributes: ['id', 'fullName', 'email', 'mobile']
      });

      res.json({ staffMembers });
    } catch (error) {
      console.error('Get staff members error:', error);
      res.status(500).json({ error: 'Failed to fetch staff members' });
    }
  },

  // Get channel partners list
  getChannelPartners: async (req, res) => {
    try {
      const channelPartners = await User.findAll({
        where: { 
          role: 'channel_partner', 
          isApproved: true,
          isActive: true
        },
        attributes: ['id', 'fullName', 'email', 'mobile', 'reraId']
      });

      res.json({ channelPartners });
    } catch (error) {
      console.error('Get channel partners error:', error);
      res.status(500).json({ error: 'Failed to fetch channel partners' });
    }
  },

  // Update user profile
  updateProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      const updates = req.body;

      // Prevent updating sensitive fields
      delete updates.password;
      delete updates.role;
      delete updates.isApproved;
      delete updates.isActive;

      await User.update(updates, { where: { id: userId } });

      const updatedUser = await User.findByPk(userId, {
        attributes: { exclude: ['password', 'otp'] }
      });

      res.json({ 
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  }
};

module.exports = userController;