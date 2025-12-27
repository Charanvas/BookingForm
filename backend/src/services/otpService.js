const crypto = require('crypto');

class OTPService {
  generateOTP() {
    return crypto.randomInt(100000, 999999).toString();
  }

  async sendOTP(mobile, otp) {
    // In production, integrate with SMS gateway like Twilio, MSG91, etc.
    console.log(`📱 Sending OTP ${otp} to mobile: ${mobile}`);
    
    // For development, just log it
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ OTP for ${mobile}: ${otp}`);
      return { success: true, message: 'OTP sent successfully (dev mode)' };
    }
    
    // Production SMS gateway integration would go here
    return { success: true, message: 'OTP sent successfully' };
  }

  isOTPExpired(otpExpiry) {
    return new Date() > new Date(otpExpiry);
  }

  getOTPExpiry() {
    return new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  }
}

module.exports = new OTPService();