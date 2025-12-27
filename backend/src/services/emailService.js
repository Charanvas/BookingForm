const nodemailer = require('nodemailer');
require('dotenv').config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  async sendWelcomeEmail(email, name) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Welcome to Property Booking System',
      html: `
        <h1>Welcome ${name}!</h1>
        <p>Thank you for registering with our Property Booking System.</p>
        <p>Your account is pending approval from our admin team.</p>
        <p>You will receive a notification once your account is approved.</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Welcome email sent to ${email}`);
    } catch (error) {
      console.error('❌ Error sending email:', error);
    }
  }

  async sendApprovalEmail(email, name) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Account Approved - Property Booking System',
      html: `
        <h1>Congratulations ${name}!</h1>
        <p>Your account has been approved.</p>
        <p>You can now login and start using the Property Booking System.</p>
        <a href="${process.env.FRONTEND_URL}/login">Login Now</a>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Approval email sent to ${email}`);
    } catch (error) {
      console.error('❌ Error sending email:', error);
    }
  }

  async sendBookingConfirmation(email, bookingDetails) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Booking Confirmation - ${bookingDetails.bookingNumber}`,
      html: `
        <h1>Booking Confirmation</h1>
        <p>Dear ${bookingDetails.applicantFullName},</p>
        <p>Your booking has been successfully created.</p>
        <h3>Booking Details:</h3>
        <ul>
          <li>Booking Number: ${bookingDetails.bookingNumber}</li>
          <li>Property: ${bookingDetails.propertyDetails}</li>
          <li>Booking Amount: ₹${bookingDetails.bookingAmount}</li>
        </ul>
        <p>Thank you for choosing us!</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Booking confirmation sent to ${email}`);
    } catch (error) {
      console.error('❌ Error sending email:', error);
    }
  }
}

module.exports = new EmailService();