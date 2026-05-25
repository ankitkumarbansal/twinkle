// routes/cart.js
const router = require('express').Router();
const c      = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.get('/',                       protect, c.getCart);
router.post('/add',                   protect, c.addToCart);
router.put('/item/:itemId',           protect, c.updateCartItem);
router.delete('/item/:itemId',        protect, c.removeFromCart);
router.delete('/clear',               protect, c.clearCart);
router.post('/save-later/:itemId',    protect, c.saveForLater);
router.post('/move-to-cart/:savedId', protect, c.moveToCart);

module.exports = router;
