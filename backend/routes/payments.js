// routes/payments.js
const router = require('express').Router();
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/auth');

// Create Stripe payment intent
router.post('/create-intent', protect, asyncHandler(async (req, res) => {
  const { amount } = req.body; // amount in paise (INR * 100)

  if (!process.env.STRIPE_SECRET_KEY) {
    // Stripe not configured — return mock
    return res.json({
      success: true,
      clientSecret: 'mock_secret_' + Date.now(),
      mock: true,
    });
  }

  const stripe        = require('stripe')(process.env.STRIPE_SECRET_KEY);
  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: 'inr',
    metadata: { userId: req.user._id.toString() },
  });

  res.json({ success: true, clientSecret: paymentIntent.client_secret });
}));

// Stripe webhook (raw body needed — mount before express.json())
router.post('/webhook', asyncHandler(async (req, res) => {
  if (!process.env.STRIPE_SECRET_KEY) return res.sendStatus(200);

  const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  const sig    = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object;
    console.log('✅ Payment succeeded:', pi.id);
    // TODO: find order by paymentIntentId and mark isPaid = true
  }

  res.sendStatus(200);
}));

module.exports = router;
