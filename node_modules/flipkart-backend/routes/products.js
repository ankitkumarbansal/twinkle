// routes/products.js
const router  = require('express').Router();
const ctrl    = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.get('/',                   ctrl.getProducts);
router.get('/search/suggest',     ctrl.suggest);
router.get('/brand/list',         ctrl.getBrands);
router.get('/:id',                ctrl.getProduct);
router.post('/',    protect, authorize('admin','seller'), ctrl.createProduct);
router.put('/:id',  protect, authorize('admin','seller'), ctrl.updateProduct);
router.delete('/:id', protect, authorize('admin'),        ctrl.deleteProduct);

module.exports = router;
