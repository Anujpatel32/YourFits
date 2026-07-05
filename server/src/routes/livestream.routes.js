const express = require('express');
const { body } = require('express-validator');
const LivestreamController = require('../controllers/livestream.controller');
const auth = require('../middleware/auth');
const adminGuard = require('../middleware/adminGuard');
const validate = require('../middleware/validate');

const router = express.Router();

// Public routes
router.get('/', LivestreamController.getAll);
router.get('/:id', LivestreamController.getById);
router.get('/:id/products', LivestreamController.getProducts);

// Admin-only routes
router.post(
  '/',
  [
    auth,
    adminGuard,
    body('title').trim().notEmpty().withMessage('Title is required.'),
    body('hostName').trim().notEmpty().withMessage('Host name is required.'),
    body('videoUrl').trim().isURL().withMessage('Provide a valid video URL.'),
    validate
  ],
  LivestreamController.create
);

router.put(
  '/:id/status',
  [
    auth,
    adminGuard,
    body('status').isIn(['scheduled', 'live', 'ended']).withMessage('Invalid status.'),
    validate
  ],
  LivestreamController.updateStatus
);

router.put(
  '/:id/pin',
  [
    auth,
    adminGuard,
    body('productId').isInt().withMessage('Product ID must be an integer.'),
    validate
  ],
  LivestreamController.pinProduct
);

router.delete(
  '/:id/pin',
  [auth, adminGuard],
  LivestreamController.unpinProduct
);

module.exports = router;
