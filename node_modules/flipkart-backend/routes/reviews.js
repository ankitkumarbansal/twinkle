// routes/reviews.js
const router = require('express').Router();
const c      = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.get('/:productId',         c.getProductReviews);
router.post('/:productId',        protect, c.createReview);
router.put('/:reviewId/helpful',  protect, c.markHelpful);

module.exports = router;
