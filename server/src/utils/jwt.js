const jwt = require('jsonwebtoken');

const DEFAULT_SECRET = 'yourfits-super-secret-jwt-key-change-in-production';
const DEFAULT_REFRESH_SECRET = 'yourfits-refresh-secret-key-change-in-production';

// Fail immediately in production if using default secrets
if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === DEFAULT_SECRET) {
    throw new Error('FATAL CONFIGURATION ERROR: JWT_SECRET environment variable is missing or using default development key in production mode.');
  }
  if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET === DEFAULT_REFRESH_SECRET) {
    throw new Error('FATAL CONFIGURATION ERROR: JWT_REFRESH_SECRET environment variable is missing or using default development key in production mode.');
  }
}

const signAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || DEFAULT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
};

const signRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET || DEFAULT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

const verifyAccessToken = (token) => {
  return jwt.verify(
    token,
    process.env.JWT_SECRET || DEFAULT_SECRET
  );
};

const verifyRefreshToken = (token) => {
  return jwt.verify(
    token,
    process.env.JWT_REFRESH_SECRET || DEFAULT_REFRESH_SECRET
  );
};

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
};
