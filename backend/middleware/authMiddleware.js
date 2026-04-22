/* ============================================================
   EXPLANATION: authMiddleware.js is the JWT VERIFICATION MIDDLEWARE.
   
   Middleware runs BETWEEN the route definition and the controller.
   When a request hits a protected route, this function runs first.
   
   How JWT verification works:
   1. Client sends: Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
   2. We extract the token string after "Bearer "
   3. jwt.verify() decodes it using our JWT_SECRET
      - If token is valid → returns the payload { id, role }
      - If expired or tampered → throws an error
   4. We attach the decoded payload to req.user
   5. Call next() to pass control to the actual controller
   
   If no token or invalid token → return 401 Unauthorized
   ============================================================ */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    // 1. Check if Authorization header exists and starts with "Bearer"
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Access denied. No token provided. Please log in.',
      });
    }

    // 2. Extract token from "Bearer <token>"
    const token = authHeader.split(' ')[1];

    // 3. Verify the token using our secret key
    // If token is expired or tampered, jwt.verify() throws an error
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find the user in the database to make sure they still exist
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }

    // 5. Attach user info to request object for downstream use
    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    // 6. Continue to the next middleware or controller
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token. Please log in again.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired. Please log in again.' });
    }
    res.status(500).json({ error: 'Authentication failed' });
  }
};

module.exports = { protect };
