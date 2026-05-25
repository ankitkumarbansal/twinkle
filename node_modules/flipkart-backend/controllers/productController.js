// controllers/productController.js
const asyncHandler = require('express-async-handler');
const Product      = require('../models/Product');
const { Review }   = require('../models/index');

// ── @GET /api/products ────────────────────────────────────────────────────────
// Query params: q, category, brand, minPrice, maxPrice, minRating, minDisc,
//               inStock, sort, page, limit, featured
exports.getProducts = asyncHandler(async (req, res) => {
  const {
    q, category, brand, minPrice, maxPrice,
    minRating, minDisc, inStock, sort,
    page = 1, limit = 20, featured,
  } = req.query;

  const filter = { isActive: true };

  // Full-text search
  if (q) filter.$text = { $search: q };
  if (category)  filter.category = category;
  if (brand)     filter.brand    = { $in: brand.split(',') };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = +minPrice;
    if (maxPrice) filter.price.$lte = +maxPrice;
  }
  if (minRating) filter['ratings.average'] = { $gte: +minRating };
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (featured === 'true') filter.isFeatured = true;

  // Discount filter (computed via aggregation when needed)
  let pipeline = null;
  if (minDisc) {
    pipeline = [
      { $match: { ...filter, $expr: { $gte: [{ $divide: [{ $subtract: ['$mrp','$price'] }, '$mrp'] }, +minDisc / 100] } } }},
    ];
  }

  // Sorting
  let sortObj = { createdAt: -1 };
  if (sort === 'price_asc')  sortObj = { price: 1 };
  if (sort === 'price_desc') sortObj = { price: -1 };
  if (sort === 'rating')     sortObj = { 'ratings.average': -1 };
  if (sort === 'popular')    sortObj = { sold: -1 };
  if (sort === 'newest')     sortObj = { createdAt: -1 };

  const skip  = (page - 1) * +limit;
  const total = await Product.countDocuments(filter);

  const products = await Product.find(filter)
    .populate('category', 'name slug emoji')
    .sort(sortObj)
    .skip(skip)
    .limit(+limit)
    .lean();

  res.json({
    success: true,
    total,
    page:  +page,
    pages: Math.ceil(total / +limit),
    count: products.length,
    products,
  });
});

// ── @GET /api/products/:id ────────────────────────────────────────────────────
exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug emoji');

  if (!product) {
    res.status(404); throw new Error('Product not found');
  }

  // Increment view count (fire-and-forget)
  Product.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).exec();

  // Fetch recent reviews
  const reviews = await Review.find({ product: product._id, status: 'approved' })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  // Similar products
  const similar = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  }).limit(8).lean();

  res.json({ success: true, product, reviews, similar });
});

// ── @POST /api/products  (admin) ─────────────────────────────────────────────
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, product });
});

// ── @PUT /api/products/:id  (admin) ──────────────────────────────────────────
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true,
  });
  if (!product) { res.status(404); throw new Error('Product not found'); }
  res.json({ success: true, product });
});

// ── @DELETE /api/products/:id  (admin) ───────────────────────────────────────
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id, { isActive: false }, { new: true }
  );
  if (!product) { res.status(404); throw new Error('Product not found'); }
  res.json({ success: true, message: 'Product deactivated' });
});

// ── @GET /api/products/search/suggest ────────────────────────────────────────
exports.suggest = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2)
    return res.json({ success: true, suggestions: [] });

  const products = await Product.find(
    { $text: { $search: q }, isActive: true },
    { score: { $meta: 'textScore' }, name: 1, brand: 1, emoji: 1, price: 1 }
  ).sort({ score: { $meta: 'textScore' } }).limit(8).lean();

  res.json({ success: true, suggestions: products });
});

// ── @GET /api/products/brand/list ────────────────────────────────────────────
exports.getBrands = asyncHandler(async (req, res) => {
  const brands = await Product.distinct('brand', { isActive: true });
  res.json({ success: true, brands: brands.sort() });
});
