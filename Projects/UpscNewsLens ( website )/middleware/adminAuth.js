/**
 * Admin Authentication Middleware
 * Verifies admin access for hidden administrative endpoints
 *
 * Strategy: Bearer token validation (expandable to JWT)
 * Production: Replace with proper OAuth2/JWT validation
 */

/**
 * Admin authentication middleware
 * Validates that request includes valid admin authorization header
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 */
const adminAuth = (req, res, next) => {
  try {
    // Extract authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.error(
        'Unauthorized: Missing authorization header',
        401,
        { required: 'Authorization: Bearer <admin_token>' }
      );
    }

    // Validate Bearer token format
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      return res.error(
        'Unauthorized: Invalid authorization format',
        401,
        { expected_format: 'Authorization: Bearer <token>' }
      );
    }

    const token = parts[1];

    // Validate token (simple implementation - replace with JWT in production)
    const validAdminTokens = process.env.ADMIN_TOKENS?.split(',') || [];

    if (!validAdminTokens.includes(token)) {
      // Log unauthorized access attempt (for security monitoring)
      console.warn(`[SECURITY] Failed admin auth attempt from ${req.ip}`);

      return res.error(
        'Unauthorized: Invalid admin token',
        403,
        { hint: 'Contact system administrator for valid credentials' }
      );
    }

    // Attach admin info to request for logging/tracking
    req.admin = {
      authenticated: true,
      token_hash: token.substring(0, 4) + '...',
      timestamp: new Date().toISOString(),
    };

    next();

  } catch (error) {
    console.error('Admin auth middleware error:', error);
    return res.error(
      'Authentication error',
      500,
      process.env.NODE_ENV === 'development' ? error.message : null
    );
  }
};

module.exports = adminAuth;
