/* ============================================================
   EXPLANATION: AdminPanelPage.jsx — admin-only control center.
   
   Protected by both:
   1. authMiddleware (JWT required)
   2. adminOnly middleware (role === 'admin' required)
   
   Features:
   1. Summary stats: total users, pending orders, total transactions
   2. All transactions table with approve/reject buttons
   3. All registered users list
   
   Tab navigation between "Transactions" and "Users" views.
   
   VIVA NOTE: The ProtectedRoute in App.jsx with adminOnly=true
   prevents any non-admin user from even seeing this page.
   ============================================================ */

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import TransactionTable from '../components/trading/TransactionTable';
import api from '../services/api';

const AdminPanelPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('transactions');
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all transactions and users
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [txRes, usersRes] = await Promise.all([
        api.get('/transactions/all'),
        api.get('/transactions/users'),
      ]);
      setTransactions(txRes.data.transactions || []);
      setUsers(usersRes.data.users || []);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Admin approves or rejects a transaction
  const handleStatusUpdate = async (txId, status) => {
    try {
      await api.patch(`/transactions/${txId}/status`, { status });
      toast.success(`Transaction ${status} successfully!`);
      // Refresh the table to show updated status
      await fetchData();
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to update status';
      toast.error(message);
    }
  };

  // Stats computed from fetched data
  const stats = {
    totalUsers: users.length,
    pendingOrders: transactions.filter(t => t.status === 'pending').length,
    totalTransactions: transactions.length,
    approvedOrders: transactions.filter(t => t.status === 'approved').length,
  };

  return (
    <div className="page admin-panel-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="admin-header-badge">
          <span className="admin-badge-icon">🛡️</span>
          <h1 className="page-title">Admin Control Panel</h1>
        </div>
        <p className="page-subtitle">Review and manage all trading requests and user accounts</p>
      </div>

      {/* Admin Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card stat-pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-value">{stats.pendingOrders}</div>
          <div className="stat-label">Pending Orders</div>
        </div>
        <div className="stat-card stat-approved">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{stats.approvedOrders}</div>
          <div className="stat-label">Approved Orders</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{stats.totalTransactions}</div>
          <div className="stat-label">Total Transactions</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tab-nav">
        <button
          id="tab-transactions-btn"
          className={`tab-btn ${activeTab === 'transactions' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          📋 All Transactions
          {stats.pendingOrders > 0 && (
            <span className="tab-badge">{stats.pendingOrders}</span>
          )}
        </button>
        <button
          id="tab-users-btn"
          className={`tab-btn ${activeTab === 'users' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 All Users
        </button>
      </div>

      {isLoading ? (
        <div className="loading-screen"><div className="loading-spinner"></div></div>
      ) : (
        <>
          {/* Transactions Tab */}
          {activeTab === 'transactions' && (
            <div className="panel-section">
              <TransactionTable
                transactions={transactions}
                isAdmin={true}
                onStatusUpdate={handleStatusUpdate}
              />
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="panel-section">
              <div className="table-wrapper">
                <table className="transaction-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Watchlist</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, index) => (
                      <tr key={u._id} className="table-row">
                        <td>{index + 1}</td>
                        <td><strong>{u.name}</strong></td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`role-pill ${u.role === 'admin' ? 'role-admin' : 'role-user'}`}>
                            {u.role.toUpperCase()}
                          </span>
                        </td>
                        <td>{u.watchlist?.length || 0} stocks</td>
                        <td>
                          {new Date(u.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'short', day: 'numeric'
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminPanelPage;
