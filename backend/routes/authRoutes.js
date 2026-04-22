/* ============================================================
   EXPLANATION: authRoutes.js maps HTTP routes to controller functions.
   
   Public routes (no JWT needed):
   - POST /api/auth/signup → anyone can register
   - POST /api/auth/login  → anyone can login
   
   Protected route (JWT required):
   - GET /api/auth/me → get current user profile
     The protect middleware runs first, verifies JWT,
     then passes to getMe controller
   ============================================================ */

const express = require('express');
const router = express.Router();
const { signup, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/signup', signup);
router.post('/login', login);

// Protected routes — must have valid JWT token
router.get('/me', protect, getMe);

module.exports = router;
