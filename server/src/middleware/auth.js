const { verifyAccessToken } = require('../utils/jwt');

/**
 * Middleware to protect routes that require authenticated user session
 */
const auth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token format.'
      });
    }

    const decoded = verifyAccessToken(token);
    req.user = decoded; // Attach { id, email, role } to request
    next();
  } catch (error) {
    let message = 'Invalid or expired access token.';
    if (error.name === 'TokenExpiredError') {
      message = 'Access token has expired.';
    }
    return res.status(401).json({
      success: false,
      message
    });
  }
};

module.exports = auth;
