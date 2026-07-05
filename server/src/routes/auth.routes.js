const express = require('express');
const { body } = require('express-validator');
const AuthController = require('../controllers/auth.controller');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Provide a valid email address.').normalizeEmail(),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long.'),
    body('name').trim().notEmpty().withMessage('Full name is required.'),
    validate
  ],
  AuthController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Provide a valid email address.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
    validate
  ],
  AuthController.login
);

router.post(
  '/refresh',
  [
    body('refreshToken').notEmpty().withMessage('Refresh token is required.'),
    validate
  ],
  AuthController.refresh
);

router.post('/logout', AuthController.logout);

module.exports = router;
