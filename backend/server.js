/* ============================================================
   EXPLANATION: server.js is the ENTRY POINT of our backend.
   It does 4 things:
   1. Loads environment variables from .env
   2. Creates an Express app and configures middleware (CORS, Helmet, Rate Limiting)
   3. Mounts all route handlers at their respective API paths
   4. Connects to MongoDB Atlas, then starts listening for requests

   When a request comes in, Express reads the URL path and delegates
   it to the right router (e.g., /api/auth → authRoutes.js)
   ============================================================ */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB Atlas
connectDB();

// Initialize Express application
const app = express();

// ─── Security Middleware ──────────────────────────────────────
// Helmet sets secure HTTP headers to protect against common attacks
app.use(helmet());

// CORS: Allow requests only from our React frontend (configured in .env)
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate Limiting: Prevent abuse - max 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests from this IP. Please try again later.' },
});
app.use('/api/', limiter);

// ─── Body Parser Middleware ───────────────────────────────────
// Allows Express to parse incoming JSON request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── API Routes ───────────────────────────────────────────────
// Each route file handles a specific feature area
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/stocks', require('./routes/stockRoutes'));
app.use('/api/watchlist', require('./routes/watchlistRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));

// ─── Health Check Route ───────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '📈 Stock Market Dashboard API is running!',
    version: '1.0.0',
    status: 'healthy',
  });
});

// ─── Global Error Handler ─────────────────────────────────────
// Catches any errors thrown by route handlers and returns a clean response
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// ─── 404 Handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});
