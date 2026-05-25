// routes/coupons.js
const router = require('express').Router();
const c      = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.get('/',          c.getActiveCoupons);
router.post('/validate', protect, c.validateCoupon);

module.exports = router;
