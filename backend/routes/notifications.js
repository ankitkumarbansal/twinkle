// routes/notifications.js
const router = require('express').Router();
const c      = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.get('/',           protect, c.getNotifications);
router.put('/:id/read',   protect, c.markRead);

module.exports = router;
