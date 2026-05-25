// controllers/orderController.js
const asyncHandler = require('express-async-handler');
const Order        = require('../models/Order');
const Product      = require('../models/Product');
const { Cart, Coupon, Notification } = require('../models/index');

// ── @POST /api/orders ─────────────────────────────────────────────────────────
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;

  if (!items || !items.length)
    return res.status(400).json({ success: false, message: 'No order items' });

  // Validate stock & build enriched items
  const enriched = [];
  for (const item of items) {
    const prod = await Product.findById(item.product);
    if (!prod) return res.status(404).json({ success: false, message: `Product ${item.product} not found` });
    if (prod.stock < item.qty)
      return res.status(400).json({ success: false, message: `Insufficient stock for ${prod.name}` });
    enriched.push({
      product: prod._id,
      name:    prod.name,
      image:   prod.images?.[0]?.url || '',
      price:   item.price || prod.price,
      mrp:     prod.mrp,
      qty:     item.qty,
      variant: item.variant || null,
    });
  }

  const itemsTotal = enriched.reduce((s, i) => s + i.price * i.qty, 0);
  let   discount   = enriched.reduce((s, i) => s + (i.mrp - i.price) * i.qty, 0);
  let   couponDisc = 0;

  // Apply coupon
  if (couponCode) {
    const coupon = await Coupon.findOne({
      code: couponCode.toUpperCase(),
      isActive: true,
      validFrom: { $lte: new Date() },
      validTill: { $gte: new Date() },
    });
    if (coupon && itemsTotal >= coupon.minOrderValue) {
      couponDisc = coupon.type === 'percent'
        ? Math.min(itemsTotal * coupon.value / 100, coupon.maxDiscount || Infinity)
        : Math.min(coupon.value, coupon.maxDiscount || coupon.value);
      coupon.usedCount += 1;
      coupon.usedBy.push(req.user._id);
      await coupon.save();
    }
  }

  const delivery = itemsTotal - couponDisc > 499 ? 0 : 40;
  const total    = itemsTotal - couponDisc + delivery;

  const order = await Order.create({
    user: req.user._id,
    items: enriched,
    shippingAddress,
    paymentMethod,
    couponCode,
    pricing: { itemsTotal, discount, couponDisc, delivery, total },
    estimatedDelivery: new Date(Date.now() + 4 * 86400000),
    statusHistory: [{ status: 'pending', note: 'Order placed' }],
  });

  // Decrement stock
  for (const item of enriched) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.qty, sold: item.qty },
    });
  }

  // Clear cart
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

  // Notify
  await Notification.create({
    user:  req.user._id,
    title: 'Order Placed!',
    body:  `Your order #${order._id} has been placed successfully.`,
    type:  'order',
    emoji: '📦',
    link:  `/orders/${order._id}`,
  });

  res.status(201).json({ success: true, order });
});

// ── @GET /api/orders ─────────────────────────────────────────────────────────
exports.getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const filter = { user: req.user._id };
  if (status) filter.status = status;

  const total  = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * +limit)
    .limit(+limit)
    .lean();

  res.json({ success: true, total, page: +page, pages: Math.ceil(total / +limit), orders });
});

// ── @GET /api/orders/:id ──────────────────────────────────────────────────────
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).lean();
  if (!order) { res.status(404); throw new Error('Order not found'); }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorised');
  }
  res.json({ success: true, order });
});

// ── @PUT /api/orders/:id/cancel ───────────────────────────────────────────────
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (order.user.toString() !== req.user._id.toString())
    { res.status(403); throw new Error('Not authorised'); }

  if (['delivered','cancelled'].includes(order.status))
    return res.status(400).json({ success: false, message: `Cannot cancel a ${order.status} order` });

  order.status = 'cancelled';
  order.statusHistory.push({ status: 'cancelled', note: req.body.reason || 'Cancelled by customer' });
  await order.save();

  // Restore stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty, sold: -item.qty } });
  }

  res.json({ success: true, message: 'Order cancelled', order });
});

// ── @PUT /api/orders/:id/status  (admin) ─────────────────────────────────────
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note, trackingId } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }

  order.status = status;
  order.statusHistory.push({ status, note });
  if (trackingId) order.trackingId = trackingId;
  if (status === 'delivered') { order.isDelivered = true; order.deliveredAt = Date.now(); }
  await order.save();

  await Notification.create({
    user:  order.user,
    title: `Order ${status.replace('_', ' ')}`,
    body:  `Your order #${order._id} is now ${status.replace('_', ' ')}.`,
    type:  'order',
    emoji: status === 'delivered' ? '✅' : '🚚',
  });

  res.json({ success: true, order });
});

// ── @GET /api/orders  (admin — all orders) ────────────────────────────────────
exports.getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const filter = status ? { status } : {};
  const total  = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * +limit)
    .limit(+limit)
    .lean();

  res.json({ success: true, total, page: +page, pages: Math.ceil(total / +limit), orders });
});
