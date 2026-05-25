// controllers/cartController.js
const asyncHandler = require('express-async-handler');
const { Cart }     = require('../models/index');
const Product      = require('../models/Product');

exports.getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name images emoji price mrp stock brand assured');
  res.json({ success: true, cart: cart || { items: [], savedForLater: [] } });
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, qty = 1, variant } = req.body;

  const product = await Product.findById(productId);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  if (product.stock < qty) return res.status(400).json({ success: false, message: 'Insufficient stock' });

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  const idx = cart.items.findIndex(i => i.product.toString() === productId);
  if (idx >= 0) {
    cart.items[idx].qty += qty;
  } else {
    cart.items.push({ product: productId, qty, variant, price: product.price });
  }

  await cart.save();
  await cart.populate('items.product', 'name images emoji price mrp stock brand');
  res.json({ success: true, cart });
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const { qty } = req.body;
  const cart    = await Cart.findOne({ user: req.user._id });
  if (!cart) { res.status(404); throw new Error('Cart not found'); }

  const item = cart.items.id(req.params.itemId);
  if (!item) { res.status(404); throw new Error('Cart item not found'); }

  if (qty <= 0) cart.items.pull(req.params.itemId);
  else          item.qty = qty;

  await cart.save();
  res.json({ success: true, cart });
});

exports.removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) { res.status(404); throw new Error('Cart not found'); }
  cart.items.pull(req.params.itemId);
  await cart.save();
  res.json({ success: true, cart });
});

exports.clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.json({ success: true, message: 'Cart cleared' });
});

exports.saveForLater = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) { res.status(404); throw new Error('Cart not found'); }
  const item = cart.items.id(req.params.itemId);
  if (!item) { res.status(404); throw new Error('Item not found'); }
  cart.savedForLater.push({ product: item.product, variant: item.variant });
  cart.items.pull(req.params.itemId);
  await cart.save();
  res.json({ success: true, cart });
});

exports.moveToCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) { res.status(404); throw new Error('Cart not found'); }
  const saved = cart.savedForLater.id(req.params.savedId);
  if (!saved) { res.status(404); throw new Error('Saved item not found'); }
  cart.items.push({ product: saved.product, qty: 1, variant: saved.variant });
  cart.savedForLater.pull(req.params.savedId);
  await cart.save();
  res.json({ success: true, cart });
});


// ─────────────────────────────────────────────────────────────────────────────
//  WISHLIST
// ─────────────────────────────────────────────────────────────────────────────
const { Wishlist } = require('../models/index');

exports.getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id })
    .populate('products', 'name images emoji price mrp ratings brand assured stock');
  res.json({ success: true, wishlist: wishlist || { products: [] } });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) wishlist = new Wishlist({ user: req.user._id, products: [] });

  const idx = wishlist.products.indexOf(productId);
  let action;
  if (idx >= 0) { wishlist.products.splice(idx, 1); action = 'removed'; }
  else          { wishlist.products.push(productId); action = 'added'; }

  await wishlist.save();
  res.json({ success: true, action, wishlist });
});


// ─────────────────────────────────────────────────────────────────────────────
//  REVIEWS
// ─────────────────────────────────────────────────────────────────────────────
const { Review } = require('../models/index');

exports.getProductReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sort = 'newest' } = req.query;
  let sortObj = { createdAt: -1 };
  if (sort === 'highest') sortObj = { rating: -1 };
  if (sort === 'lowest')  sortObj = { rating: 1 };
  if (sort === 'helpful') sortObj = { helpful: -1 };

  const total   = await Review.countDocuments({ product: req.params.productId, status: 'approved' });
  const reviews = await Review.find({ product: req.params.productId, status: 'approved' })
    .populate('user', 'name avatar')
    .sort(sortObj)
    .skip((page - 1) * +limit)
    .limit(+limit)
    .lean();

  res.json({ success: true, total, pages: Math.ceil(total / +limit), reviews });
});

exports.createReview = asyncHandler(async (req, res) => {
  const { rating, title, body } = req.body;
  const productId = req.params.productId;

  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) return res.status(409).json({ success: false, message: 'You already reviewed this product' });

  const review = await Review.create({
    product: productId, user: req.user._id,
    rating, title, body,
  });
  await review.populate('user', 'name avatar');
  res.status(201).json({ success: true, review });
});

exports.markHelpful = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) { res.status(404); throw new Error('Review not found'); }
  const idx = review.helpful.indexOf(req.user._id);
  if (idx >= 0) review.helpful.splice(idx, 1);
  else          review.helpful.push(req.user._id);
  await review.save();
  res.json({ success: true, helpfulCount: review.helpful.length });
});


// ─────────────────────────────────────────────────────────────────────────────
//  COUPONS
// ─────────────────────────────────────────────────────────────────────────────
const { Coupon } = require('../models/index');

exports.validateCoupon = asyncHandler(async (req, res) => {
  const { code, orderTotal } = req.body;
  const coupon = await Coupon.findOne({
    code: code.toUpperCase(), isActive: true,
    validFrom: { $lte: new Date() }, validTill: { $gte: new Date() },
  });

  if (!coupon) return res.status(404).json({ success: false, message: 'Invalid or expired coupon' });
  if (orderTotal < coupon.minOrderValue)
    return res.status(400).json({ success: false, message: `Minimum order value ₹${coupon.minOrderValue} required` });

  const userUsed = coupon.usedBy.filter(id => id.toString() === req.user._id.toString()).length;
  if (userUsed >= coupon.perUserLimit)
    return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });

  const discount = coupon.type === 'percent'
    ? Math.min(orderTotal * coupon.value / 100, coupon.maxDiscount || Infinity)
    : Math.min(coupon.value, coupon.maxDiscount || coupon.value);

  res.json({
    success: true,
    coupon: { code: coupon.code, description: coupon.description, type: coupon.type, value: coupon.value },
    discount: Math.round(discount),
  });
});

exports.getActiveCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({
    isActive: true, validTill: { $gte: new Date() },
    $or: [{ usageLimit: null }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }],
  }).select('-usedBy').lean();
  res.json({ success: true, coupons });
});


// ─────────────────────────────────────────────────────────────────────────────
//  NOTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────
const { Notification } = require('../models/index');

exports.getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const total = await Notification.countDocuments({ user: req.user._id });
  const notifs = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .skip((page - 1) * +limit)
    .limit(+limit)
    .lean();
  const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
  res.json({ success: true, total, unreadCount, notifications: notifs });
});

exports.markRead = asyncHandler(async (req, res) => {
  if (req.params.id === 'all') {
    await Notification.updateMany({ user: req.user._id }, { read: true });
  } else {
    await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true });
  }
  res.json({ success: true, message: 'Marked as read' });
});
