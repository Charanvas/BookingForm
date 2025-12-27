const User = require('../models/User');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const otpService = require('../services/otpService');
const emailService = require('../services/emailService');

const authController = {
  // Register new user
  register: async (req, res) => {
    try {
      const { email, password, role, fullName, mobile, reraId } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered' });
      }

      // Check if mobile already exists
      const existingMobile = await User.findOne({ where: { mobile } });
      if (existingMobile) {
        return res.status(400).json({ error: 'Mobile number already registered' });
      }

      // Create user
      const user = await User.create({
        email,
        password,
        role: role || 'user',
        fullName,
        mobile,
        reraId: role === 'channel_partner' ? reraId : null,
        isApproved: role === 'admin' // Auto-approve admin
      });

      // Send welcome email
      await emailService.sendWelcomeEmail(email, fullName);

      res.status(201).json({
        message: 'Registration successful. Please wait for admin approval.',
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          isApproved: user.isApproved
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Registration failed' });
    }
  },

  // Login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      if (!user.isActive) {
        return res.status(403).json({ error: 'Account is deactivated' });
      }

      if (!user.isApproved && user.role !== 'admin') {
        return res.status(403).json({ error: 'Account pending approval' });
      }

      const token = jwt.sign(
        { userId: user.id, role: user.role },
        jwtConfig.secret,
        { expiresIn: jwtConfig.expiresIn }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          mobile: user.mobile,
          isApproved: user.isApproved,
          mobileVerified: user.mobileVerified
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  },

  // Send OTP
  sendOTP: async (req, res) => {
    try {
      const { mobile } = req.body;
      const userId = req.user.id;

      const otp = otpService.generateOTP();
      const otpExpiry = otpService.getOTPExpiry();

      await User.update(
        { otp, otpExpiry },
        { where: { id: userId } }
      );

      await otpService.sendOTP(mobile, otp);

      res.json({ message: 'OTP sent successfully' });
    } catch (error) {
      console.error('Send OTP error:', error);
      res.status(500).json({ error: 'Failed to send OTP' });
    }
  },

  // Verify OTP
  verifyOTP: async (req, res) => {
    try {
      const { otp } = req.body;
      const userId = req.user.id;

      const user = await User.findByPk(userId);

      if (!user.otp || user.otp !== otp) {
        return res.status(400).json({ error: 'Invalid OTP' });
      }

      if (otpService.isOTPExpired(user.otpExpiry)) {
        return res.status(400).json({ error: 'OTP expired' });
      }

      await User.update(
        { 
          mobileVerified: true, 
          otp: null, 
          otpExpiry: null 
        },
        { where: { id: userId } }
      );

      res.json({ message: 'Mobile number verified successfully' });
    } catch (error) {
      console.error('Verify OTP error:', error);
      res.status(500).json({ error: 'OTP verification failed' });
    }
  },

  // Get current user
  getCurrentUser: async (req, res) => {
    try {
      res.json({ user: req.user });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({ error: 'Failed to get user details' });
    }
  }
};

module.exports = authController;