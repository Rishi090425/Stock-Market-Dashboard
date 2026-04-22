/* ============================================================
   EXPLANATION: watchlistRoutes.js handles user watchlist CRUD.
   
   All routes require JWT authentication (protect middleware).
   
   Routes:
   - GET    /api/watchlist          → get my watchlist with live prices
   - POST   /api/watchlist/add      → add a stock symbol
   - DELETE /api/watchlist/remove/:symbol → remove a symbol
   ============================================================ */

const express = require('express');
const router = express.Router();
const {
  addToWatchlist,
  removeFromWatchlist,
  getWatchlist,
} = require('../controllers/watchlistController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getWatchlist);
router.post('/add', protect, addToWatchlist);
router.delete('/remove/:symbol', protect, removeFromWatchlist);

module.exports = router;
