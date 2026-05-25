// ─────────────────────────────────────────────────────────────────────────────
//  server.js  —  Flipkart Clone Express Entry Point
// ─────────────────────────────────────────────────────────────────────────────
const express      = require('express');
const mongoose     = require('mongoose');
const cors         = require('cors');
const helmet       = require('helmet');
const morgan       = require('morgan');
const rateLimit    = require('express-rate-limit');
const dotenv       = require('dotenv');
const path         = require('path');

dotenv.config();

// ── Route imports ─────────────────────────────────────────────────────────────
const authRoutes        = require('./routes/auth');
const productRoutes     = require('./routes/products');
const categoryRoutes    = require('./routes/categories');
const cartRoutes        = require('./routes/cart');
const wishlistRoutes    = require('./routes/wishlist');
const orderRoutes       = require('./routes/orders');
const userRoutes        = require('./routes/users');
const reviewRoutes      = require('./routes/reviews');
const couponRoutes      = require('./routes/coupons');
const addressRoutes     = require('./routes/addresses');
const paymentRoutes     = require('./routes/payments');
const uploadRoutes      = require('./routes/uploads');
const notificationRoutes= require('./routes/notifications');
const { errorHandler, notFound } = require('./middleware/error');

const app = express();

// ── Security & Utility Middleware ────────────────────────────────────────────
app.use(helmet());
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));

// Global rate limiter (100 req / 15 min per IP)
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Static uploads ────────────────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) =>
  res.json({ status: 'ok', env: process.env.NODE_ENV, timestamp: new Date() })
);

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/products',      productRoutes);
app.use('/api/categories',    categoryRoutes);
app.use('/api/cart',          cartRoutes);
app.use('/api/wishlist',      wishlistRoutes);
app.use('/api/orders',        orderRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/reviews',       reviewRoutes);
app.use('/api/coupons',       couponRoutes);
app.use('/api/addresses',     addressRoutes);
app.use('/api/payments',      paymentRoutes);
app.use('/api/uploads',       uploadRoutes);
app.use('/api/notifications', notificationRoutes);

// ── Serve React build in production ──────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  app.get('*', (_, res) =>
    res.sendFile(path.resolve(__dirname, '../frontend/build', 'index.html'))
  );
}

// ── Error Handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── DB + Server Start ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/flipkart_clone')
  .then(() => {
    console.log('✅  MongoDB connected');
    app.listen(PORT, () =>
      console.log(`🚀  Server running on http://localhost:${PORT} [${process.env.NODE_ENV}]`)
    );
  })
  .catch(err => {
    console.error('❌  MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
