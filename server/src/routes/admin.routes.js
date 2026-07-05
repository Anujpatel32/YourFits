const express = require('express');
const { body } = require('express-validator');
const AdminController = require('../controllers/admin.controller');
const auth = require('../middleware/auth');
const adminGuard = require('../middleware/adminGuard');
const validate = require('../middleware/validate');

const router = express.Router();

// All admin endpoints require authentication AND role=admin
router.use(auth);
router.use(adminGuard);

// 1. Metrics & Logs
router.get('/metrics', AdminController.getMetrics);

// 2. Product Management
router.post(
  '/products',
  [
    body('name').trim().notEmpty().withMessage('Product name is required.'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be greater than 0.'),
    body('categoryId').isInt().withMessage('Category ID must be an integer.'),
    body('stock').isInt({ min: 0 }).withMessage('Stock cannot be negative.'),
    body('imageUrl').isURL().withMessage('Provide a valid product image URL.'),
    validate
  ],
  AdminController.createProduct
);

router.put(
  '/products/:id',
  [
    body('name').trim().notEmpty().withMessage('Product name cannot be empty.'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be greater than 0.'),
    body('categoryId').isInt().withMessage('Category ID must be an integer.'),
    body('stock').isInt({ min: 0 }).withMessage('Stock cannot be negative.'),
    body('imageUrl').isURL().withMessage('Provide a valid product image URL.'),
    body('isActive').isBoolean().withMessage('isActive must be a boolean.'),
    validate
  ],
  AdminController.updateProduct
);

router.delete('/products/:id', AdminController.deleteProduct);

// 3. Order Management
router.get('/orders', AdminController.getAllOrders);
router.put(
  '/orders/:id/status',
  [
    body('status').isIn(['pending', 'paid', 'shipped', 'delivered', 'cancelled']).withMessage('Invalid order status.'),
    validate
  ],
  AdminController.updateOrderStatus
);

// 4. User Management
router.get('/users', AdminController.getAllUsers);

// 5. Category Management
router.post(
  '/categories',
  [
    body('name').trim().notEmpty().withMessage('Category name is required.'),
    validate
  ],
  AdminController.createCategory
);

router.put(
  '/categories/:id',
  [
    body('name').trim().notEmpty().withMessage('Category name cannot be empty.'),
    validate
  ],
  AdminController.updateCategory
);

router.delete('/categories/:id', AdminController.deleteCategory);

module.exports = router;
