const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });
const router = require('express').Router();
const {handleImageUpload, handleOnAllBooks, handleOnRecentlyProduct, handleOnProductDetail, handelOnAddToCart, getCartValue, handeleOnCartPage, handleRemovebtn, handleOnCollection, handlePlacedOrder, handleOnSearch} = require('../controllers/home.controllers');

router.post('/sellBook', upload.array('Images[]', 10), handleImageUpload);
router.get('/allproducts', handleOnAllBooks);
router.get('/recently', handleOnRecentlyProduct);
router.post('/product/ID', handleOnProductDetail);
router.post('/product/addtocart/ID', handelOnAddToCart);
router.post('/cartvalue', getCartValue);
router.post('/cart', handeleOnCartPage);
router.post('/cart/remove', handleRemovebtn);
router.post('/collection/:category', handleOnCollection);
router.post('/cart/payment/placedorder', handlePlacedOrder);
router.get('/search/:query', handleOnSearch);

module.exports = router;