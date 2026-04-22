/* ============================================================
   EXPLANATION: stockRoutes.js maps stock-related endpoints.
   
   All stock routes are PROTECTED — user must be logged in.
   This prevents unauthorized access to our Finnhub API proxy.
   
   Routes:
   - GET /api/stocks/search?query=apple → search symbols
   - GET /api/stocks/quote/:symbol      → get current price
   - GET /api/stocks/candles/:symbol    → historical chart data
   ============================================================ */

const express = require('express');
const router = express.Router();
const { getQuote, getCandles, searchSymbol } = require('../controllers/stockController');
const { protect } = require('../middleware/authMiddleware');

// All stock routes require a valid JWT token
router.get('/search', protect, searchSymbol);
router.get('/quote/:symbol', protect, getQuote);
router.get('/candles/:symbol', protect, getCandles);

module.exports = router;
