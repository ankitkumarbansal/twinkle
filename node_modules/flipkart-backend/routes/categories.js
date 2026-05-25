// routes/categories.js
const router = require('express').Router();
const asyncHandler = require('express-async-handler');
const { Category } = require('../models/index');
const { protect, authorize } = require('../middleware/auth');

router.get('/', asyncHandler(async (req, res) => {
  const cats = await Category.find({ isActive: true }).sort({ sortOrder: 1 });
  res.json({ success: true, categories: cats });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) { res.status(404); throw new Error('Category not found'); }
  res.json({ success: true, category: cat });
}));

router.post('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const cat = await Category.create(req.body);
  res.status(201).json({ success: true, category: cat });
}));

router.put('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, category: cat });
}));

module.exports = router;
