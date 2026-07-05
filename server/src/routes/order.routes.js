const express = require('express');
const { body } = require('express-validator');
const OrderController = require('../controllers/order.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(auth); // Secure order operations

router.get('/', OrderController.getHistory);
router.get('/:id', OrderController.getDetail);
router.post('/:id/cancel', OrderController.cancelOrder);

router.post(
  '/checkout',
  [
    body('shippingAddress.street').trim().notEmpty().withMessage('Street address is required.'),
    body('shippingAddress.city').trim().notEmpty().withMessage('City is required.'),
    body('shippingAddress.state').trim().notEmpty().withMessage('State is required.'),
    body('shippingAddress.zip').trim().notEmpty().withMessage('Zip/Postal code is required.'),
    validate
  ],
  OrderController.checkout
);

module.exports = router;
