const UserModel = require('../models/user.model');
const { hashPassword, comparePassword } = require('../utils/hash');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');

class AuthController {
  static async register(req, res, next) {
    try {
      const { email, password, name } = req.body;

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.'
        });
      }

      // Hash password
      const passwordHash = await hashPassword(password);

      // Create user
      const userId = await UserModel.create({ email, passwordHash, name });
      const user = await UserModel.findById(userId);

      // Sign tokens
      const accessToken = signAccessToken(user);
      const refreshToken = signRefreshToken(user);

      // Save refresh token in DB
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days matching JWT expiration
      await UserModel.saveRefreshToken(user.id, refreshToken, expiresAt);

      res.status(201).json({
        success: true,
        message: 'Account registered successfully!',
        user,
        accessToken,
        refreshToken
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      // Verify password
      const isMatch = await comparePassword(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      // Get safe profile object
      const safeUser = await UserModel.findById(user.id);

      // Sign tokens
      const accessToken = signAccessToken(safeUser);
      const refreshToken = signRefreshToken(safeUser);

      // Clean existing user refresh tokens & Save new refresh token in DB
      await UserModel.deleteUserRefreshTokens(safeUser.id);
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      await UserModel.saveRefreshToken(safeUser.id, refreshToken, expiresAt);

      res.status(200).json({
        success: true,
        message: 'Logged in successfully!',
        user: safeUser,
        accessToken,
        refreshToken
      });
    } catch (error) {
      next(error);
    }
  }

  static async refresh(req, res, next) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          message: 'Refresh token is required.'
        });
      }

      // Find token in database
      const dbToken = await UserModel.findRefreshToken(refreshToken);
      if (!dbToken) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired refresh token.'
        });
      }

      // Verify token
      const decoded = verifyRefreshToken(refreshToken);
      const user = await UserModel.findById(decoded.id);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User associated with this token not found.'
        });
      }

      // Sign new access token
      const accessToken = signAccessToken(user);

      res.status(200).json({
        success: true,
        accessToken
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token.'
      });
    }
  }

  static async logout(req, res, next) {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) {
        await UserModel.deleteRefreshToken(refreshToken);
      }
      res.status(200).json({
        success: true,
        message: 'Logged out successfully.'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
