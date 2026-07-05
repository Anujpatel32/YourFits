const UserModel = require('../models/user.model');
const { hashPassword, comparePassword } = require('../utils/hash');

class UserController {
  static async getProfile(req, res, next) {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User profile not found.'
        });
      }

      res.status(200).json({
        success: true,
        user
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { name, preferences } = req.body;
      const success = await UserModel.updateProfile(req.user.id, { name, preferences });
      if (!success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to update profile.'
        });
      }

      const updatedUser = await UserModel.findById(req.user.id);
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully!',
        user: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;

      // Find user full record (including password_hash)
      const user = await UserModel.findByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found.'
        });
      }

      // Verify current password
      const isMatch = await comparePassword(currentPassword, user.password_hash);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Incorrect current password.'
        });
      }

      // Hash and update new password
      const newHash = await hashPassword(newPassword);
      await UserModel.updatePassword(req.user.id, newHash);

      res.status(200).json({
        success: true,
        message: 'Password changed successfully!'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;
