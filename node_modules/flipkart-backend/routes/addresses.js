// routes/addresses.js
const router = require('express').Router();
const asyncHandler = require('express-async-handler');
const User   = require('../models/User');
const { protect } = require('../middleware/auth');

// GET all addresses
router.get('/', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('addresses');
  res.json({ success: true, addresses: user.addresses });
}));

// POST add address
router.post('/', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach(a => { a.isDefault = false; });
  }
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ success: true, addresses: user.addresses });
}));

// PUT update address
router.put('/:addrId', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.addrId);
  if (!addr) { res.status(404); throw new Error('Address not found'); }
  if (req.body.isDefault) user.addresses.forEach(a => { a.isDefault = false; });
  Object.assign(addr, req.body);
  await user.save();
  res.json({ success: true, addresses: user.addresses });
}));

// DELETE address
router.delete('/:addrId', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.pull(req.params.addrId);
  await user.save();
  res.json({ success: true, addresses: user.addresses });
}));

module.exports = router;
