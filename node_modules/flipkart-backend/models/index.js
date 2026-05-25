// models/Order.js
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     String,
  image:    String,
  price:    { type: Number, required: true },
  mrp:      Number,
  qty:      { type: Number, required: true, min: 1 },
  variant:  mongoose.Schema.Types.Mixed,
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  shippingAddress: {
    fullName: String, phone: String,
    line1: String, line2: String,
    city: String, state: String, pincode: String,
  },
  paymentMethod: { type: String, enum: ['cod','card','upi','netbanking','wallet'], required: true },
  paymentResult: {
    id: String, status: String,
    updateTime: String, email: String,
  },
  pricing: {
    itemsTotal:   { type: Number, required: true },
    discount:     { type: Number, default: 0 },
    couponDisc:   { type: Number, default: 0 },
    delivery:     { type: Number, default: 0 },
    total:        { type: Number, required: true },
  },
  couponCode: String,
  status: {
    type: String,
    enum: ['pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','returned'],
    default: 'pending',
  },
  statusHistory: [{
    status:    String,
    timestamp: { type: Date, default: Date.now },
    note:      String,
  }],
  isPaid:       { type: Boolean, default: false },
  paidAt:       Date,
  isDelivered:  { type: Boolean, default: false },
  deliveredAt:  Date,
  estimatedDelivery: Date,
  trackingId:   String,
}, { timestamps: true });

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

module.exports = mongoose.model('Order', orderSchema);


// ─────────────────────────────────────────────────────────────────────────────
//  Cart Model
// ─────────────────────────────────────────────────────────────────────────────
const cartSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    qty:     { type: Number, default: 1, min: 1 },
    variant: mongoose.Schema.Types.Mixed,
    price:   Number,
  }],
  savedForLater: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    variant: mongoose.Schema.Types.Mixed,
  }],
}, { timestamps: true });

const Cart = mongoose.model('Cart', cartSchema);


// ─────────────────────────────────────────────────────────────────────────────
//  Review Model
// ─────────────────────────────────────────────────────────────────────────────
const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  title:   { type: String, required: true, trim: true },
  body:    { type: String, required: true, trim: true },
  images:  [String],
  helpful: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  verified:{ type: Boolean, default: false },   // verified purchase
  status:  { type: String, enum: ['pending','approved','rejected'], default: 'approved' },
}, { timestamps: true });

reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// After save / remove — recompute product rating
async function updateProductRating(productId) {
  const Product = mongoose.model('Product');
  const stats = await mongoose.model('Review').aggregate([
    { $match: { product: productId, status: 'approved' } },
    {
      $group: {
        _id: '$product',
        avg:   { $avg: '$rating' },
        count: { $sum: 1 },
        r1: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } },
        r2: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
        r3: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
        r4: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
        r5: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
      },
    },
  ]);
  if (stats.length) {
    const s = stats[0];
    await Product.findByIdAndUpdate(productId, {
      'ratings.average': Math.round(s.avg * 10) / 10,
      'ratings.count':   s.count,
      'ratings.dist':    { 1: s.r1, 2: s.r2, 3: s.r3, 4: s.r4, 5: s.r5 },
    });
  }
}

reviewSchema.post('save',   doc => updateProductRating(doc.product));
reviewSchema.post('remove', doc => updateProductRating(doc.product));

const Review = mongoose.model('Review', reviewSchema);


// ─────────────────────────────────────────────────────────────────────────────
//  Coupon Model
// ─────────────────────────────────────────────────────────────────────────────
const couponSchema = new mongoose.Schema({
  code:         { type: String, required: true, unique: true, uppercase: true },
  description:  String,
  type:         { type: String, enum: ['percent','flat'], default: 'percent' },
  value:        { type: Number, required: true },
  maxDiscount:  Number,
  minOrderValue:{ type: Number, default: 0 },
  usageLimit:   { type: Number, default: null },  // null = unlimited
  usedCount:    { type: Number, default: 0 },
  perUserLimit: { type: Number, default: 1 },
  usedBy:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  validFrom:    { type: Date, default: Date.now },
  validTill:    { type: Date, required: true },
  isActive:     { type: Boolean, default: true },
  applicableTo: { type: String, enum: ['all','category','product'], default: 'all' },
  categoryId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  productId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
}, { timestamps: true });

const Coupon = mongoose.model('Coupon', couponSchema);


// ─────────────────────────────────────────────────────────────────────────────
//  Notification Model
// ─────────────────────────────────────────────────────────────────────────────
const notificationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:   { type: String, required: true },
  body:    { type: String, required: true },
  type:    { type: String, enum: ['order','offer','system','wishlist','review'], default: 'system' },
  emoji:   { type: String, default: '🔔' },
  read:    { type: Boolean, default: false },
  link:    String,
  meta:    mongoose.Schema.Types.Mixed,
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);


// ─────────────────────────────────────────────────────────────────────────────
//  Category Model
// ─────────────────────────────────────────────────────────────────────────────
const categorySchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true },
  slug:        { type: String, required: true, unique: true },
  emoji:       String,
  image:       String,
  parent:      { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  description: String,
  isActive:    { type: Boolean, default: true },
  sortOrder:   { type: Number, default: 0 },
}, { timestamps: true });

const Category = mongoose.model('Category', categorySchema);


// ─────────────────────────────────────────────────────────────────────────────
//  Wishlist Model
// ─────────────────────────────────────────────────────────────────────────────
const wishlistSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  products:[{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
}, { timestamps: true });

const Wishlist = mongoose.model('Wishlist', wishlistSchema);


module.exports = { Cart, Review, Coupon, Notification, Category, Wishlist };
