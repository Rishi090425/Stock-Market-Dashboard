/* ============================================================
   EXPLANATION: StockDetailsPage.jsx is the detailed view for one stock.
   
   Route: /stock/:symbol (e.g., /stock/AAPL)
   Uses useParams() to extract the symbol from the URL.
   
   Features:
   1. Full quote data (price, change%, high, low, open, prev close)
   2. Historical chart (ChartComponent with 7/30 day toggle)
   3. Buy/Sell form → submits transaction to backend
   4. Watchlist toggle button
   
   The buy/sell form pre-fills the current price for convenience.
   ============================================================ */

import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import ChartComponent from '../components/stock/ChartComponent';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const StockDetailsPage = () => {
  const { symbol } = useParams(); // Get symbol from URL (/stock/:symbol)
  const { user, updateUser } = useAuth();
  const [quote, setQuote] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tradeForm, setTradeForm] = useState({
    type: 'buy',
    quantity: 1,
    price: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);

  // Fetch stock quote on mount
  useEffect(() => {
    const fetchQuote = async () => {
      setIsLoading(true);
      try {
        const response = await api.get(`/stocks/quote/${symbol}`);
        const quoteData = response.data.quote;
        setQuote(quoteData);
        // Pre-fill current price in the trade form
        setTradeForm(prev => ({ ...prev, price: quoteData.currentPrice.toFixed(2) }));
      } catch (error) {
        toast.error(`Failed to load data for ${symbol}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuote();
    setInWatchlist(user?.watchlist?.includes(symbol.toUpperCase()) || false);
  }, [symbol, user]);

  // Toggle watchlist
  const handleWatchlistToggle = async () => {
    try {
      if (inWatchlist) {
        await api.delete(`/watchlist/remove/${symbol}`);
        setInWatchlist(false);
        toast.success(`${symbol} removed from watchlist`);
      } else {
        await api.post('/watchlist/add', { symbol });
        setInWatchlist(true);
        toast.success(`${symbol} added to watchlist ⭐`);
      }
      await updateUser();
    } catch (error) {
      toast.error('Failed to update watchlist');
    }
  };

  // Submit buy or sell transaction
  const handleTradeSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await api.post('/transactions', {
        symbol: symbol.toUpperCase(),
        type: tradeForm.type,
        quantity: Number(tradeForm.quantity),
        price: Number(tradeForm.price),
      });

      toast.success(
        `${tradeForm.type.toUpperCase()} request for ${tradeForm.quantity} share(s) of ${symbol} submitted! ✅`
      );
    } catch (error) {
      const message = error.response?.data?.error || 'Transaction submission failed';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPositive = quote?.change >= 0;

  return (
    <div className="page stock-details-page">
      {isLoading ? (
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading {symbol}...</p>
        </div>
      ) : (
        <>
          {/* Stock Header */}
          <div className="stock-header">
            <div className="stock-header-left">
              <h1 className="stock-symbol-large">{symbol.toUpperCase()}</h1>
              <div className="stock-price-large">
                ${quote?.currentPrice?.toFixed(2)}
              </div>
              <div className={`stock-change-large ${isPositive ? 'positive' : 'negative'}`}>
                {isPositive ? '▲' : '▼'} ${Math.abs(quote?.change || 0).toFixed(2)}
                ({Math.abs(quote?.changePercent || 0).toFixed(2)}%)
              </div>
            </div>
            <button
              id="watchlist-toggle-btn"
              className={`btn ${inWatchlist ? 'btn-watchlist-active' : 'btn-outline'}`}
              onClick={handleWatchlistToggle}
            >
              {inWatchlist ? '⭐ In Watchlist' : '☆ Add to Watchlist'}
            </button>
          </div>

          {/* Key Metrics */}
          <div className="metrics-grid">
            <div className="metric-card">
              <span className="metric-label">Open</span>
              <span className="metric-value">${quote?.open?.toFixed(2)}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">High</span>
              <span className="metric-value positive">${quote?.high?.toFixed(2)}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Low</span>
              <span className="metric-value negative">${quote?.low?.toFixed(2)}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Prev Close</span>
              <span className="metric-value">${quote?.previousClose?.toFixed(2)}</span>
            </div>
          </div>

          {/* Chart + Trade Form Side by Side */}
          <div className="details-layout">
            {/* Historical Chart */}
            <div className="chart-section">
              <ChartComponent symbol={symbol.toUpperCase()} />
            </div>

            {/* Buy / Sell Form */}
            <div className="trade-section">
              <div className="trade-card">
                <h3 className="trade-title">Place Order</h3>
                <form id="trade-form" className="trade-form" onSubmit={handleTradeSubmit}>
                  {/* Buy / Sell Toggle */}
                  <div className="trade-type-toggle">
                    <button
                      id="trade-buy-btn"
                      type="button"
                      className={`trade-type-btn ${tradeForm.type === 'buy' ? 'active-buy' : ''}`}
                      onClick={() => setTradeForm(prev => ({ ...prev, type: 'buy' }))}
                    >
                      BUY
                    </button>
                    <button
                      id="trade-sell-btn"
                      type="button"
                      className={`trade-type-btn ${tradeForm.type === 'sell' ? 'active-sell' : ''}`}
                      onClick={() => setTradeForm(prev => ({ ...prev, type: 'sell' }))}
                    >
                      SELL
                    </button>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Quantity (Shares)</label>
                    <input
                      id="trade-quantity"
                      type="number"
                      className="form-input"
                      min="1"
                      value={tradeForm.quantity}
                      onChange={(e) => setTradeForm(prev => ({ ...prev, quantity: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Price per Share ($)</label>
                    <input
                      id="trade-price"
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={tradeForm.price}
                      onChange={(e) => setTradeForm(prev => ({ ...prev, price: e.target.value }))}
                      required
                    />
                  </div>

                  {/* Order Summary */}
                  <div className="order-summary">
                    <span>Estimated Total:</span>
                    <strong>
                      ${(Number(tradeForm.quantity) * Number(tradeForm.price) || 0).toFixed(2)}
                    </strong>
                  </div>

                  <button
                    id="trade-submit-btn"
                    type="submit"
                    className={`btn btn-full ${tradeForm.type === 'buy' ? 'btn-buy' : 'btn-sell'}`}
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Submitting...'
                      : `Submit ${tradeForm.type.toUpperCase()} Request`}
                  </button>

                  <p className="trade-disclaimer">
                    ⚠️ Orders are subject to admin approval before execution.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StockDetailsPage;
