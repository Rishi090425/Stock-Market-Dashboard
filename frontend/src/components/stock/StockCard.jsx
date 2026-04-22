/* ============================================================
   EXPLANATION: StockCard.jsx displays a stock's key metrics.
   
   Receives props from parent (DashboardPage or WatchlistPage):
   - symbol: "AAPL"
   - quote: { currentPrice, change, changePercent, high, low, previousClose }
   - onRemoveWatchlist: function to remove from watchlist
   - onAddWatchlist: function to add to watchlist
   - isInWatchlist: boolean
   
   The card shows color-coded change indicators:
   - Green: price went up (positive change)
   - Red: price went down (negative change)
   ============================================================ */

import { useNavigate } from 'react-router-dom';

const StockCard = ({ symbol, quote, isInWatchlist, onToggleWatchlist }) => {
  const navigate = useNavigate();
  const isPositive = quote?.change >= 0;
  const changeColor = isPositive ? 'positive' : 'negative';
  const changeIcon = isPositive ? '▲' : '▼';

  return (
    <div
      id={`stock-card-${symbol}`}
      className="stock-card"
      onClick={() => navigate(`/stock/${symbol}`)}
      style={{ cursor: 'pointer' }}
    >
      {/* Header: Symbol + Watchlist Button */}
      <div className="stock-card-header">
        <div>
          <h3 className="stock-symbol">{symbol}</h3>
        </div>
        <button
          id={`watchlist-btn-${symbol}`}
          className={`watchlist-btn ${isInWatchlist ? 'in-watchlist' : ''}`}
          onClick={(e) => {
            e.stopPropagation(); // Don't navigate when clicking watchlist button
            onToggleWatchlist && onToggleWatchlist(symbol, isInWatchlist);
          }}
          title={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          {isInWatchlist ? '⭐' : '☆'}
        </button>
      </div>

      {/* Current Price */}
      <div className="stock-price">
        ${quote?.currentPrice?.toFixed(2) || '—'}
      </div>

      {/* Price Change */}
      <div className={`stock-change ${changeColor}`}>
        <span>{changeIcon}</span>
        <span>${Math.abs(quote?.change || 0).toFixed(2)}</span>
        <span>({Math.abs(quote?.changePercent || 0).toFixed(2)}%)</span>
      </div>

      {/* OHLC Data */}
      <div className="stock-metrics">
        <div className="metric">
          <span className="metric-label">High</span>
          <span className="metric-value">${quote?.high?.toFixed(2) || '—'}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Low</span>
          <span className="metric-value">${quote?.low?.toFixed(2) || '—'}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Prev Close</span>
          <span className="metric-value">${quote?.previousClose?.toFixed(2) || '—'}</span>
        </div>
      </div>

      <div className="stock-card-footer">
        <span className="view-details">View Details →</span>
      </div>
    </div>
  );
};

export default StockCard;
