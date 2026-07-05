/**
 * Middleware to restrict route access to Admin users only
 * MUST be registered AFTER the auth middleware (so req.user exists)
 */
const adminGuard = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Access restricted to administrator accounts.'
    });
  }
  next();
};

module.exports = adminGuard;
