const express = require('express');
const { body } = require('express-validator');
const UserController = require('../controllers/user.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(auth); // Secure all profile endpoints

router.get('/profile', UserController.getProfile);

router.put(
  '/profile',
  [
    body('name').trim().notEmpty().withMessage('Full name cannot be empty.'),
    validate
  ],
  UserController.updateProfile
);

router.put(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters long.'),
    validate
  ],
  UserController.changePassword
);

module.exports = router;
