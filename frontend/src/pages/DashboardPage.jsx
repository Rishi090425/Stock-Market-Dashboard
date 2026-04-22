/* ============================================================
   EXPLANATION: DashboardPage.jsx is the main user landing page.
   
   Features:
   1. Stock search bar → searches Finnhub via backend
   2. Displays search results as StockCards
   3. Shows the user's watchlist with live prices
   4. Popular default stocks shown on load (AAPL, TSLA, MSFT, GOOGL)
   
   State management:
   - searchQuery: current search input
   - searchResults: symbols from /api/stocks/search
   - watchlistData: stocks with prices from /api/watchlist
   - defaultStocks: pre-loaded popular stocks
   ============================================================ */

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import StockCard from '../components/stock/StockCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

// Default popular stocks to show on dashboard
const POPULAR_SYMBOLS = ['AAPL', 'TSLA', 'MSFT', 'GOOGL', 'AMZN', 'NVDA'];

const DashboardPage = () => {
  const { user, updateUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [popularStocks, setPopularStocks] = useState([]);
  const [watchlistData, setWatchlistData] = useState([]);
  const [isLoadingPopular, setIsLoadingPopular] = useState(true);
  const [isLoadingWatchlist, setIsLoadingWatchlist] = useState(false);

  // Load popular stocks on mount
  useEffect(() => {
    const loadPopularStocks = async () => {
      try {
        const quotes = await Promise.all(
          POPULAR_SYMBOLS.map(sym =>
            api.get(`/stocks/quote/${sym}`).then(r => ({ symbol: sym, quote: r.data.quote })).catch(() => null)
          )
        );
        setPopularStocks(quotes.filter(Boolean));
      } catch (error) {
        console.error('Failed to load popular stocks');
      } finally {
        setIsLoadingPopular(false);
      }
    };

    loadPopularStocks();
    loadWatchlist();
  }, []);

  const loadWatchlist = async () => {
    setIsLoadingWatchlist(true);
    try {
      const response = await api.get('/watchlist');
      setWatchlistData(response.data.watchlist || []);
    } catch (error) {
      console.error('Failed to load watchlist');
    } finally {
      setIsLoadingWatchlist(false);
    }
  };

  // Search handler with debounce-like behavior
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await api.get(`/stocks/search?query=${searchQuery}`);
      setSearchResults(response.data.results || []);
      if (response.data.results.length === 0) {
        toast.error('No stocks found for that search');
      }
    } catch (error) {
      toast.error('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  // Toggle watchlist for a given symbol
  const handleToggleWatchlist = async (symbol, isInWatchlist) => {
    try {
      if (isInWatchlist) {
        await api.delete(`/watchlist/remove/${symbol}`);
        toast.success(`${symbol} removed from watchlist`);
      } else {
        await api.post('/watchlist/add', { symbol });
        toast.success(`${symbol} added to watchlist ⭐`);
      }
      // Refresh watchlist data and user (to update badge count)
      await loadWatchlist();
      await updateUser();
    } catch (error) {
      toast.error('Failed to update watchlist');
    }
  };

  const isInWatchlist = (symbol) => user?.watchlist?.includes(symbol) || false;

  return (
    <div className="page dashboard-page">
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Market Dashboard</h1>
        <p className="page-subtitle">Search stocks, track your watchlist, and make smart investments</p>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <form id="stock-search-form" className="search-form" onSubmit={handleSearch}>
          <input
            id="stock-search-input"
            type="text"
            className="search-input"
            placeholder="Search by symbol or company name (e.g. AAPL, Tesla)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            id="stock-search-btn"
            type="submit"
            className="btn btn-primary"
            disabled={isSearching}
          >
            {isSearching ? 'Searching...' : '🔍 Search'}
          </button>
        </form>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <section className="dashboard-section">
          <h2 className="section-title">Search Results</h2>
          <div className="search-results-list">
            {searchResults.map(result => (
              <div key={result.symbol} className="search-result-item">
                <div>
                  <strong>{result.symbol}</strong>
                  <span className="result-description">{result.description}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* My Watchlist */}
      {watchlistData.length > 0 && (
        <section className="dashboard-section">
          <h2 className="section-title">⭐ My Watchlist</h2>
          <div className="stocks-grid">
            {watchlistData.map(stock => (
              <StockCard
                key={stock.symbol}
                symbol={stock.symbol}
                quote={stock}
                isInWatchlist={true}
                onToggleWatchlist={handleToggleWatchlist}
              />
            ))}
          </div>
        </section>
      )}

      {/* Popular Stocks */}
      <section className="dashboard-section">
        <h2 className="section-title">🔥 Popular Stocks</h2>
        {isLoadingPopular ? (
          <div className="loading-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="stock-card skeleton"></div>
            ))}
          </div>
        ) : (
          <div className="stocks-grid">
            {popularStocks.map(({ symbol, quote }) => (
              <StockCard
                key={symbol}
                symbol={symbol}
                quote={quote}
                isInWatchlist={isInWatchlist(symbol)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
