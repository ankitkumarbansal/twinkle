// routes/users.js
const router = require('express').Router();
const asyncHandler = require('express-async-handler');
const User   = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Admin: list all users
router.get('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, q } = req.query;
  const filter = q
    ? { $or: [{ name: RegExp(q,'i') }, { email: RegExp(q,'i') }] }
    : {};
  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip((page-1)*+limit).limit(+limit);
  res.json({ success: true, total, users });
}));

// Admin: get/update/delete specific user
router.get('/:id',    protect, authorize('admin'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  res.json({ success: true, user: user.toPublic() });
}));

router.put('/:id',    protect, authorize('admin'), asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, user: user.toPublic() });
}));

router.delete('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isActive: false });
  res.json({ success: true, message: 'User deactivated' });
}));

module.exports = router;
