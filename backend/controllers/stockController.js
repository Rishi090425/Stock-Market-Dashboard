/* ============================================================
   EXPLANATION: stockController.js handles all stock market data.
   
   CRITICAL SECURITY POINT: The frontend NEVER calls Finnhub directly.
   All API calls go: React → Our Backend → Finnhub API
   This keeps the API key hidden in our .env file on the server.
   
   Functions:
   1. getQuote(symbol): Returns current price, high, low, % change
   2. getCandles(symbol, period): Returns historical OHLCV data for charts
   3. searchSymbol(query): Searches for stock symbols by company name
   
   Finnhub API Endpoints used:
   - GET /quote?symbol=AAPL  → current price data
   - GET /stock/candle        → historical candlestick data
   - GET /search              → symbol search
   ============================================================ */

const axios = require('axios');

const FINNHUB_BASE = process.env.FINNHUB_BASE_URL || 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY;

// ─── GET STOCK QUOTE ─────────────────────────────────────────
// GET /api/stocks/quote/:symbol
// Returns: current price (c), change (d), % change (dp), high (h), low (l), prev close (pc)
const getQuote = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({ error: 'Stock symbol is required' });
    }

    // Call Finnhub API (API key sent as query param)
    const response = await axios.get(`${FINNHUB_BASE}/quote`, {
      params: { symbol: symbol.toUpperCase(), token: API_KEY },
    });

    const data = response.data;

    // Finnhub returns 0 for everything if symbol doesn't exist
    if (!data || data.c === 0) {
      return res.status(404).json({ error: `Symbol "${symbol}" not found or market is closed` });
    }

    res.status(200).json({
      success: true,
      symbol: symbol.toUpperCase(),
      quote: {
        currentPrice: data.c,    // Current price
        change: data.d,           // Change in price
        changePercent: data.dp,   // % change from previous close
        high: data.h,             // Today's high
        low: data.l,              // Today's low
        open: data.o,             // Today's open
        previousClose: data.pc,   // Previous close price
        timestamp: data.t,        // Unix timestamp
      },
    });
  } catch (error) {
    console.error('Finnhub Quote Error:', error.message);
    res.status(500).json({ error: 'Failed to fetch stock quote from Finnhub' });
  }
};

// ─── GET STOCK CANDLES (Historical Chart Data) ───────────────
// GET /api/stocks/candles/:symbol?period=7 or ?period=30
// Returns OHLCV data array for charts
const getCandles = async (req, res) => {
  try {
    const { symbol } = req.params;
    const period = parseInt(req.query.period) || 30; // Days of history

    // Calculate Unix timestamps for the date range
    const to = Math.floor(Date.now() / 1000);                  // Now
    const from = to - period * 24 * 60 * 60;                   // N days ago

    // Finnhub /stock/candle params:
    // resolution: D = daily, W = weekly, M = monthly
    const response = await axios.get(`${FINNHUB_BASE}/stock/candle`, {
      params: {
        symbol: symbol.toUpperCase(),
        resolution: 'D',    // Daily candles
        from,
        to,
        token: API_KEY,
      },
    });

    const data = response.data;

    // Finnhub returns { s: "no_data" } when no data available
    if (!data || data.s === 'no_data') {
      return res.status(404).json({ error: `No historical data found for "${symbol}"` });
    }

    // Transform Finnhub's arrays into array of objects for easier frontend use
    // Finnhub returns parallel arrays: c[], h[], l[], o[], v[], t[]
    const candles = data.t.map((timestamp, index) => ({
      date: new Date(timestamp * 1000).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric'
      }),
      close: data.c[index],
      high: data.h[index],
      low: data.l[index],
      open: data.o[index],
      volume: data.v[index],
    }));

    res.status(200).json({
      success: true,
      symbol: symbol.toUpperCase(),
      period,
      candles,
    });
  } catch (error) {
    console.error('Finnhub Candles Error:', error.message);
    res.status(500).json({ error: 'Failed to fetch historical chart data' });
  }
};

// ─── SEARCH SYMBOLS ──────────────────────────────────────────
// GET /api/stocks/search?query=apple
// Returns list of matching stock symbols
const searchSymbol = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const response = await axios.get(`${FINNHUB_BASE}/search`, {
      params: { q: query, token: API_KEY },
    });

    // Filter to only show common stocks (type: "Common Stock")
    const results = response.data.result
      ? response.data.result
          .filter(item => item.type === 'Common Stock')
          .slice(0, 10)  // Limit to 10 results
          .map(item => ({
            symbol: item.symbol,
            description: item.description,
            type: item.type,
          }))
      : [];

    res.status(200).json({ success: true, results });
  } catch (error) {
    console.error('Finnhub Search Error:', error.message);
    res.status(500).json({ error: 'Failed to search symbols' });
  }
};

module.exports = { getQuote, getCandles, searchSymbol };
