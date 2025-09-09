const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendEmail } = require('../utils/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

// Register User
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already in use.' });

    // Create new user
    const user = new User({ name, email, password, role });
    await user.save();

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Send welcome email
    await sendEmail({
      to: email,
      subject: 'Welcome to EventEase!',
      text: `Hello ${name},\n\nThank you for registering at EventEase!`,
      html: `<p>Hello ${name},</p><p>Thank you for registering at EventEase!</p>`
    });

    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed.', error: err.message });
  }
};

// Login User
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials.' });

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials.' });

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed.', error: err.message });
  }
};

// Get user profile with registered events
exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user details
    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    // Get user's registered events (only upcoming events)
    const Registration = require('../models/registrationModel');
    const Event = require('../models/eventModel');

    const registrations = await Registration.find({ user: userId })
      .populate({
        path: 'event',
        match: { date: { $gte: new Date() } } // Only upcoming events
      })
      .sort({ createdAt: -1 });

    // Filter out registrations where event is null (past events)
    const upcomingRegistrations = registrations.filter(reg => reg.event !== null);

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      registeredEvents: upcomingRegistrations.map(reg => ({
        id: reg.event._id,
        title: reg.event.title,
        date: reg.event.date,
        venue: reg.event.venue,
        registrationDate: reg.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user profile.', error: err.message });
  }
};

// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    // Check if user has exceeded reset attempts (max 3 per hour)
    if (user.resetPasswordAttempts >= 3 && user.resetPasswordLastAttempt) {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      if (user.resetPasswordLastAttempt > oneHourAgo) {
        return res.status(429).json({ message: 'Too many reset attempts. Try again in an hour.' });
      } else {
        // Reset attempts after one hour
        user.resetPasswordAttempts = 0;
      }
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Set OTP and expiration (15 minutes)
    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    user.resetPasswordAttempts += 1;
    user.resetPasswordLastAttempt = new Date();

    await user.save();

    // Send reset email
    await sendEmail({
      to: email,
      subject: 'Password Reset OTP - EventEase',
      text: `Your password reset OTP is: ${otp}\n\nThis OTP will expire in 15 minutes.\n\nIf you didn't request this, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>Hello ${user.name},</p>
          <p>You requested a password reset for your EventEase account.</p>
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
            <h3 style="color: #007bff; margin: 0; font-size: 24px;">${otp}</h3>
            <p style="margin: 10px 0 0 0; color: #666;">Your 6-digit OTP</p>
          </div>
          <p>This OTP will expire in <strong>15 minutes</strong>.</p>
          <p>If you didn't request this password reset, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">EventEase Team</p>
        </div>
      `
    });

    res.status(200).json({ message: 'Password reset OTP sent to your email.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send reset email.', error: err.message });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    // Check if OTP exists and hasn't expired
    if (!user.resetPasswordOTP || !user.resetPasswordOTPExpires) {
      return res.status(400).json({ message: 'No password reset request found.' });
    }

    if (new Date() > user.resetPasswordOTPExpires) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    // Verify OTP
    if (user.resetPasswordOTP !== otp) {
      return res.status(400).json({ message: 'Invalid OTP.' });
    }

    // Update password
    user.password = newPassword;
    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpires = null;
    user.resetPasswordAttempts = 0;
    user.resetPasswordLastAttempt = null;

    await user.save();

    // Send confirmation email
    await sendEmail({
      to: email,
      subject: 'Password Reset Successful - EventEase',
      text: `Hello ${user.name},\n\nYour password has been successfully reset.\n\nIf you didn't make this change, please contact support immediately.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #28a745;">Password Reset Successful</h2>
          <p>Hello ${user.name},</p>
          <p>Your password has been successfully reset for your EventEase account.</p>
          <p>You can now log in with your new password.</p>
          <p>If you didn't make this change, please contact our support team immediately.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">EventEase Team</p>
        </div>
      `
    });

    res.status(200).json({ message: 'Password reset successful.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reset password.', error: err.message });
  }
};
