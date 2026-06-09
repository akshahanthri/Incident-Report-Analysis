const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'incident_report_analyzer_jwt_super_secret_key_2026';

// 1. Protect routes (JWT verification)
exports.protect = async (req, res, next) => {
  let token;

  // Check if authorization header is present and format is valid
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      error: { message: 'Authentication required. Please login to access this resource' }
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Attach decoded user token payload to request
    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role
    };

    next();
  } catch (error) {
    console.error('JWT Verification error:', error.message);
    return res.status(401).json({
      error: { message: 'Session expired or invalid token. Please log in again' }
    });
  }
};

// 2. Restrict to specific roles (Authorization)
exports.restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: { message: `Access denied. Your role '${req.user ? req.user.role : 'Guest'}' is not authorized to perform this action` }
      });
    }
    next();
  };
};
