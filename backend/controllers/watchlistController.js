/* ============================================================
   EXPLANATION: watchlistController.js manages a user's saved stocks.
   
   The watchlist is stored as an array of stock symbols in the User
   document itself (e.g., watchlist: ["AAPL", "TSLA", "NVDA"]).
   
   Operations:
   - addToWatchlist: Push a symbol into user's watchlist array
     Uses MongoDB $addToSet operator (prevents duplicates automatically)
   - removeFromWatchlist: Pull a symbol from the watchlist array
     Uses MongoDB $pull operator
   - getWatchlist: Returns all watchlisted stocks with live quotes
     Calls getQuote from stockController for each symbol
   
   All routes are protected — req.user comes from authMiddleware.js
   ============================================================ */

const axios = require('axios');
const User = require('../models/User');

const FINNHUB_BASE = process.env.FINNHUB_BASE_URL || 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY;

// Helper: Fetch quote for a single symbol
const fetchQuote = async (symbol) => {
  try {
    const response = await axios.get(`${FINNHUB_BASE}/quote`, {
      params: { symbol, token: API_KEY },
    });
    return { ...response.data, symbol };
  } catch {
    return null;
  }
};

// ─── ADD TO WATCHLIST ─────────────────────────────────────────
// POST /api/watchlist/add
// Body: { symbol: "AAPL" }
const addToWatchlist = async (req, res) => {
  try {
    const { symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    // $addToSet adds the symbol only if it's not already in the array
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { watchlist: symbol.toUpperCase() } },
      { new: true }  // Return the updated document
    );

    res.status(200).json({
      success: true,
      message: `${symbol.toUpperCase()} added to watchlist`,
      watchlist: user.watchlist,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
};

// ─── REMOVE FROM WATCHLIST ────────────────────────────────────
// DELETE /api/watchlist/remove/:symbol
const removeFromWatchlist = async (req, res) => {
  try {
    const { symbol } = req.params;

    // $pull removes all instances of the symbol from the array
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { watchlist: symbol.toUpperCase() } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: `${symbol.toUpperCase()} removed from watchlist`,
      watchlist: user.watchlist,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
};

// ─── GET WATCHLIST WITH LIVE QUOTES ──────────────────────────
// GET /api/watchlist
// Returns each symbol with live Finnhub price data
const getWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.watchlist || user.watchlist.length === 0) {
      return res.status(200).json({ success: true, watchlist: [] });
    }

    // Fetch quotes for all watchlisted symbols in parallel
    const quotePromises = user.watchlist.map(symbol => fetchQuote(symbol));
    const quotes = await Promise.all(quotePromises);

    // Filter out any failed fetches and format the response
    const watchlistWithPrices = quotes
      .filter(q => q !== null)
      .map(q => ({
        symbol: q.symbol,
        currentPrice: q.c,
        change: q.d,
        changePercent: q.dp,
        high: q.h,
        low: q.l,
        previousClose: q.pc,
      }));

    res.status(200).json({ success: true, watchlist: watchlistWithPrices });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch watchlist' });
  }
};

module.exports = { addToWatchlist, removeFromWatchlist, getWatchlist };
