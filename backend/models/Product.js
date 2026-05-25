// models/Product.js
const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  label: String,       // e.g. "8GB / 128GB"
  attrs: mongoose.Schema.Types.Mixed,  // { color:'Black', ram:'8GB', storage:'128GB' }
  price:    { type: Number, required: true },
  mrp:      { type: Number, required: true },
  stock:    { type: Number, default: 0 },
  sku:      String,
}, { _id: true });

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true, index: 'text' },
  brand:       { type: String, required: true, index: true },
  category:    { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  subcategory: String,
  description: { type: String, required: true },
  images:      [{ url: String, alt: String }],
  emoji:       { type: String, default: '📦' },          // fallback icon
  price:       { type: Number, required: true },          // default / base price
  mrp:         { type: Number, required: true },
  stock:       { type: Number, default: 0 },
  variants:    [variantSchema],
  specs:       { type: mongoose.Schema.Types.Mixed },     // free-form key:value
  highlights:  [String],
  tags:        [String],
  assured:     { type: Boolean, default: false },         // Flipkart Assured badge
  isFeatured:  { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  seller: {
    name:   { type: String, default: 'Flipkart Seller' },
    rating: { type: Number, default: 4.0 },
  },
  ratings: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count:   { type: Number, default: 0 },
    dist:    { '1': Number, '2': Number, '3': Number, '4': Number, '5': Number },
  },
  sold:        { type: Number, default: 0 },
  views:       { type: Number, default: 0 },
}, { timestamps: true });

// Full-text search index
productSchema.index({ name: 'text', brand: 'text', tags: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ 'ratings.average': -1 });
productSchema.index({ price: 1 });

// Virtual: discount %
productSchema.virtual('discountPercent').get(function () {
  return this.mrp > 0 ? Math.round((this.mrp - this.price) / this.mrp * 100) : 0;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
