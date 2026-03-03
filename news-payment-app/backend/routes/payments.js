const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, getPaymentHistory, getCurrentBill } = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

router.get('/current-bill', authenticate, getCurrentBill);
router.post('/create-order', authenticate, createOrder);
router.post('/verify', authenticate, verifyPayment);
router.get('/history', authenticate, getPaymentHistory);

module.exports = router;
