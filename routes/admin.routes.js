const router = require('express').Router();
const {orders} = require('../controllers/admin.controllers');

router.get('/orders', orders);

module.exports = router;