const express = require('express');
const { body } = require('express-validator');
const CartController = require('../controllers/cart.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(auth); // Secure cart operations

router.get('/', CartController.getCart);

router.post(
  '/items',
  [
    body('productId').isInt().withMessage('Valid product ID is required.'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be 1 or greater.'),
    body('size').trim().notEmpty().withMessage('Size is required.'),
    body('color').trim().notEmpty().withMessage('Color is required.'),
    validate
  ],
  CartController.addItem
);

router.put(
  '/items/:id',
  [
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be 1 or greater.'),
    validate
  ],
  CartController.updateQuantity
);

router.delete('/items/:id', CartController.removeItem);
router.delete('/', CartController.clear);

module.exports = router;
