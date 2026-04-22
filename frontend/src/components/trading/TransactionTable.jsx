/* ============================================================
   EXPLANATION: TransactionTable.jsx displays a sortable transaction list.
   
   Used in two places:
   1. UserPanelPage → shows only the user's own transactions
   2. AdminPanelPage → shows all transactions with approve/reject buttons
   
   Props:
   - transactions: array of transaction objects
   - isAdmin: boolean — shows admin controls if true
   - onStatusUpdate: function(id, status) — admin approve/reject callback
   
   Status color coding:
   - pending → yellow
   - approved → green
   - rejected → red
   ============================================================ */

import { useState } from 'react';

const STATUS_COLORS = {
  pending: 'status-pending',
  approved: 'status-approved',
  rejected: 'status-rejected',
};

const TransactionTable = ({ transactions = [], isAdmin = false, onStatusUpdate }) => {
  const [processingId, setProcessingId] = useState(null);

  const handleStatusUpdate = async (id, status) => {
    setProcessingId(id);
    try {
      await onStatusUpdate(id, status);
    } finally {
      setProcessingId(null);
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-icon">📋</p>
        <p>No transactions found.</p>
        {!isAdmin && <p className="empty-hint">Submit a buy or sell request to get started!</p>}
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="transaction-table">
        <thead>
          <tr>
            {isAdmin && <th>User</th>}
            <th>Symbol</th>
            <th>Type</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Total</th>
            <th>Status</th>
            <th>Date</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx._id} className="table-row">
              {/* Admin column: Show user info */}
              {isAdmin && (
                <td className="td-user">
                  <span className="user-name">{tx.user?.name || 'Unknown'}</span>
                  <span className="user-email">{tx.user?.email}</span>
                </td>
              )}

              {/* Stock Symbol */}
              <td>
                <span className="symbol-badge">{tx.symbol}</span>
              </td>

              {/* Buy or Sell */}
              <td>
                <span className={`type-badge type-${tx.type}`}>
                  {tx.type.toUpperCase()}
                </span>
              </td>

              {/* Quantity */}
              <td>{tx.quantity}</td>

              {/* Price per share */}
              <td>${tx.price?.toFixed(2)}</td>

              {/* Total value */}
              <td className="td-total">
                ${tx.totalValue?.toFixed(2) || (tx.quantity * tx.price).toFixed(2)}
              </td>

              {/* Status Badge */}
              <td>
                <span className={`status-badge ${STATUS_COLORS[tx.status]}`}>
                  {tx.status.toUpperCase()}
                </span>
              </td>

              {/* Date */}
              <td className="td-date">
                {new Date(tx.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </td>

              {/* Admin Action Buttons */}
              {isAdmin && (
                <td className="td-actions">
                  {tx.status === 'pending' ? (
                    <>
                      <button
                        id={`approve-btn-${tx._id}`}
                        className="btn btn-approve btn-sm"
                        onClick={() => handleStatusUpdate(tx._id, 'approved')}
                        disabled={processingId === tx._id}
                      >
                        {processingId === tx._id ? '...' : '✓ Approve'}
                      </button>
                      <button
                        id={`reject-btn-${tx._id}`}
                        className="btn btn-reject btn-sm"
                        onClick={() => handleStatusUpdate(tx._id, 'rejected')}
                        disabled={processingId === tx._id}
                      >
                        {processingId === tx._id ? '...' : '✗ Reject'}
                      </button>
                    </>
                  ) : (
                    <span className="action-done">
                      {tx.status === 'approved' ? '✅ Done' : '❌ Done'}
                    </span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
