/* ============================================================
   EXPLANATION: UserPanelPage.jsx = the user's personal portfolio.
   
   Features:
   1. Stats cards: total transactions, pending count, approved count
   2. Transaction history table (user's own only)
   3. Quick buy/sell form to submit new orders without navigating away
   
   All data is fetched from GET /api/transactions/my
   which only returns transactions belonging to the logged-in user
   (enforced by authMiddleware using the JWT on the backend).
   ============================================================ */

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import TransactionTable from '../components/trading/TransactionTable';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const UserPanelPage = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tradeForm, setTradeForm] = useState({
    symbol: '',
    type: 'buy',
    quantity: 1,
    price: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch user's transactions
  const fetchTransactions = async () => {
    try {
      const response = await api.get('/transactions/my');
      setTransactions(response.data.transactions || []);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Quick trade submission
  const handleTradeSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await api.post('/transactions', {
        symbol: tradeForm.symbol.toUpperCase(),
        type: tradeForm.type,
        quantity: Number(tradeForm.quantity),
        price: Number(tradeForm.price),
      });

      toast.success(`${tradeForm.type.toUpperCase()} request submitted for ${tradeForm.symbol.toUpperCase()}! ✅`);

      // Reset form + refresh table
      setTradeForm({ symbol: '', type: 'buy', quantity: 1, price: '' });
      await fetchTransactions();
    } catch (error) {
      const message = error.response?.data?.error || 'Transaction failed';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Compute stats from transactions
  const stats = {
    total: transactions.length,
    pending: transactions.filter(t => t.status === 'pending').length,
    approved: transactions.filter(t => t.status === 'approved').length,
    rejected: transactions.filter(t => t.status === 'rejected').length,
  };

  return (
    <div className="page user-panel-page">
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">My Portfolio</h1>
        <p className="page-subtitle">Welcome, {user?.name} — manage your buy/sell orders</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Orders</div>
        </div>
        <div className="stat-card stat-pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card stat-approved">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{stats.approved}</div>
          <div className="stat-label">Approved</div>
        </div>
        <div className="stat-card stat-rejected">
          <div className="stat-icon">❌</div>
          <div className="stat-value">{stats.rejected}</div>
          <div className="stat-label">Rejected</div>
        </div>
      </div>

      {/* Quick Trade Form */}
      <div className="panel-section">
        <h2 className="section-title">💰 Quick Trade</h2>
        <div className="quick-trade-card">
          <form id="quick-trade-form" className="quick-trade-form" onSubmit={handleTradeSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Stock Symbol</label>
                <input
                  id="quick-trade-symbol"
                  type="text"
                  className="form-input"
                  placeholder="e.g. AAPL"
                  value={tradeForm.symbol}
                  onChange={(e) => setTradeForm(prev => ({ ...prev, symbol: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Order Type</label>
                <select
                  id="quick-trade-type"
                  className="form-input form-select"
                  value={tradeForm.type}
                  onChange={(e) => setTradeForm(prev => ({ ...prev, type: e.target.value }))}
                >
                  <option value="buy">BUY</option>
                  <option value="sell">SELL</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input
                  id="quick-trade-quantity"
                  type="number"
                  className="form-input"
                  min="1"
                  value={tradeForm.quantity}
                  onChange={(e) => setTradeForm(prev => ({ ...prev, quantity: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Price ($)</label>
                <input
                  id="quick-trade-price"
                  type="number"
                  step="0.01"
                  className="form-input"
                  placeholder="0.00"
                  value={tradeForm.price}
                  onChange={(e) => setTradeForm(prev => ({ ...prev, price: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group form-btn-group">
                <label className="form-label">&nbsp;</label>
                <button
                  id="quick-trade-submit-btn"
                  type="submit"
                  className={`btn ${tradeForm.type === 'buy' ? 'btn-buy' : 'btn-sell'}`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : `Submit ${tradeForm.type.toUpperCase()}`}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Transaction History */}
      <div className="panel-section">
        <h2 className="section-title">📜 Transaction History</h2>
        {isLoading ? (
          <div className="loading-screen"><div className="loading-spinner"></div></div>
        ) : (
          <TransactionTable transactions={transactions} isAdmin={false} />
        )}
      </div>
    </div>
  );
};

export default UserPanelPage;
