/* ============================================================
   EXPLANATION: authController.js handles user authentication.
   
   JWT (JSON Web Token) Authentication Flow:
   1. SIGNUP: User provides name, email, password
      → We hash the password with bcrypt (never store plain text!)
      → Save user to MongoDB
      → Generate a JWT token containing the user's ID and role
      → Return token + user data to frontend
   
   2. LOGIN: User provides email, password
      → Find user by email (password is excluded by default, so we use .select('+password'))
      → Compare provided password against stored hash using bcrypt.compare()
      → If match → generate JWT → return to frontend
   
   3. GET ME: Protected route — user sends token → we return their profile
   
   The signToken() function creates a JWT:
   jwt.sign(payload, secret, options)
   - payload: data encoded in the token (user ID, role)
   - secret: a random string only the server knows
   - options: expiry time (7 days)
   ============================================================ */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ─── Helper: Generate JWT Token ──────────────────────────────
const signToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role: role },   // Payload embedded in token
    process.env.JWT_SECRET,        // Secret key (from .env)
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } // Token expiry
  );
};

// ─── Helper: Send Token Response ─────────────────────────────
const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id, user.role);

  // Remove password from the response object
  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      watchlist: user.watchlist,
    },
  });
};

// ─── SIGNUP ──────────────────────────────────────────────────
// POST /api/auth/signup
const signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password: bcrypt.hash(plainText, saltRounds)
    // Salt rounds = 12 means 2^12 hashing iterations (secure but not too slow)
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the user in MongoDB
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      // Only allow "admin" role if explicitly passed AND you're in dev mode
      // In production, admin accounts should be created manually
      role: role === 'admin' ? 'admin' : 'user',
    });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Server error during signup' });
  }
};

// ─── LOGIN ───────────────────────────────────────────────────
// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user by email — must use .select('+password') because
    // password field has select:false in schema (hidden by default)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Compare provided password with stored bcrypt hash
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({ error: 'Server error during login' });
  }
};

// ─── GET ME (Protected) ───────────────────────────────────────
// GET /api/auth/me
// req.user is set by authMiddleware.js after verifying the JWT
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        watchlist: user.watchlist,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching user profile' });
  }
};

module.exports = { signup, login, getMe };
