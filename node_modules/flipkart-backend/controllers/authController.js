// controllers/authController.js
const asyncHandler = require('express-async-handler');
const crypto       = require('crypto');
const User         = require('../models/User');

// ── helpers ───────────────────────────────────────────────────────────────────
const sendToken = (user, statusCode, res) => {
  const token = user.getSignedJWT();
  res.status(statusCode).json({
    success: true,
    token,
    user: user.toPublic(),
  });
};

// ── @POST /api/auth/register ──────────────────────────────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: 'name, email and password are required' });

  const existing = await User.findOne({ email });
  if (existing)
    return res.status(409).json({ success: false, message: 'Email already registered' });

  const user = await User.create({ name, email, phone, password });
  sendToken(user, 201, res);
});

// ── @POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ success: false, message: 'Email and password are required' });

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ success: false, message: 'Invalid email or password' });

  if (!user.isActive)
    return res.status(403).json({ success: false, message: 'Account deactivated' });

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  sendToken(user, 200, res);
});

// ── @GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user: user.toPublic() });
});

// ── @POST /api/auth/logout ────────────────────────────────────────────────────
exports.logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// ── @PUT /api/auth/update-profile ────────────────────────────────────────────
exports.updateProfile = asyncHandler(async (req, res) => {
  const fields = ['name', 'phone', 'gender', 'dob', 'avatar'];
  const updates = {};
  fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user: user.toPublic() });
});

// ── @PUT /api/auth/change-password ───────────────────────────────────────────
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword)))
    return res.status(400).json({ success: false, message: 'Current password is incorrect' });

  user.password = newPassword;
  await user.save();
  sendToken(user, 200, res);
});

// ── @POST /api/auth/forgot-password ──────────────────────────────────────────
exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user)
    return res.status(404).json({ success: false, message: 'No account with that email' });

  const token = crypto.randomBytes(20).toString('hex');
  user.resetPasswordToken  = crypto.createHash('sha256').update(token).digest('hex');
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 min
  await user.save({ validateBeforeSave: false });

  // In production: send email with resetUrl
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  console.log('Reset URL (dev only):', resetUrl);

  res.json({ success: true, message: 'Password reset link sent to email', resetUrl });
});

// ── @PUT /api/auth/reset-password/:token ─────────────────────────────────────
exports.resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user   = await User.findOne({
    resetPasswordToken:  hashed,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user)
    return res.status(400).json({ success: false, message: 'Invalid or expired token' });

  user.password            = req.body.password;
  user.resetPasswordToken  = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  sendToken(user, 200, res);
});
