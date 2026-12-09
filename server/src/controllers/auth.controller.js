import crypto from 'crypto';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendMail } from '../utils/mailer.js';
import { signToken } from '../utils/token.js';

const authResponse = (res, user, status = 200) =>
  res.status(status).json({ success: true, token: signToken(user), user });

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (await User.exists({ email })) throw ApiError.conflict('An account with this email already exists');
  const user = await User.create({ name, email, password, phone, role: 'student' });
  authResponse(res, user, 201);
});

// POST /api/auth/login   (body.role = 'admin' for the admin login screen)
export const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (role === 'admin' && user.role !== 'admin') {
    throw ApiError.forbidden('This account does not have admin access');
  }
  authResponse(res, user);
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, phone } = req.body;
  if (email && email !== req.user.email && (await User.exists({ email }))) {
    throw ApiError.conflict('That email is already in use');
  }
  if (name !== undefined) req.user.name = name;
  if (email !== undefined) req.user.email = email;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();
  res.json({ success: true, user: req.user, message: 'Profile updated' });
});

// PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  if (currentPassword === newPassword) {
    throw ApiError.badRequest('New password must be different from the current one');
  }
  user.password = newPassword;
  await user.save();
  authResponse(res, user); // fresh token
});

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  const generic = {
    success: true,
    message: 'If that email is registered, a reset link has been sent. It is valid for 15 minutes.',
  };
  if (!user) return res.json(generic); // do not reveal which emails exist

  const rawToken = user.createResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrls[0]}/reset-password/${rawToken}`;
  const { delivered } = await sendMail({
    to: user.email,
    subject: 'Reset your Campus Canteen password',
    text: `Hi ${user.name},\n\nReset your password using this link (valid for 15 minutes):\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
    html: `<p>Hi ${user.name},</p><p>Reset your password using the link below (valid for 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you did not request this, ignore this email.</p>`,
  });

  // Development convenience: without SMTP, return the link so you can test the flow.
  res.json(!delivered && !env.isProd ? { ...generic, devResetUrl: resetUrl } : generic);
});

// POST /api/auth/reset-password/:token
export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');
  if (!user) throw ApiError.badRequest('This reset link is invalid or has expired');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  authResponse(res, user);
});
