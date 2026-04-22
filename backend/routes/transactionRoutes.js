/* ============================================================
   EXPLANATION: transactionRoutes.js handles trading requests.
   
   Route protection levels:
   - protect: Any logged-in user (requires valid JWT)
   - adminOnly: Must have role === "admin" in JWT payload
   
   User routes:
   - POST /api/transactions     → submit a buy/sell request
   - GET  /api/transactions/my  → view own transaction history
   
   Admin-only routes:
   - GET   /api/transactions/all           → view all transactions
   - GET   /api/transactions/users         → view all registered users
   - PATCH /api/transactions/:id/status    → approve or reject a transaction
   ============================================================ */

const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getMyTransactions,
  getAllTransactions,
  updateTransactionStatus,
  getAllUsers,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// User routes (JWT required)
router.post('/', protect, createTransaction);
router.get('/my', protect, getMyTransactions);

// Admin-only routes (JWT + admin role required)
router.get('/all', protect, adminOnly, getAllTransactions);
router.get('/users', protect, adminOnly, getAllUsers);
router.patch('/:id/status', protect, adminOnly, updateTransactionStatus);

module.exports = router;
