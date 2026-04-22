/* ============================================================
   EXPLANATION: transactionController.js handles buy/sell orders.
   
   Trading Flow:
   1. User submits a buy/sell request with symbol, quantity, price
   2. We create a Transaction document with status: "pending"
   3. Admin can view ALL pending transactions
   4. Admin approves or rejects → status updated in MongoDB
   
   This is the APPROVAL SYSTEM:
   - Users see only their OWN transactions (filtered by user ID)
   - Admins see ALL transactions (+ user details via .populate())
   - Only admins can change the status field
   
   .populate('user', 'name email') fetches the User document
   and inserts name + email into the transaction result.
   ============================================================ */

const Transaction = require('../models/Transaction');

// ─── CREATE TRANSACTION (User submits buy/sell) ───────────────
// POST /api/transactions
// Protected: user role
const createTransaction = async (req, res) => {
  try {
    const { symbol, type, quantity, price } = req.body;

    // Validate required fields
    if (!symbol || !type || !quantity || !price) {
      return res.status(400).json({ error: 'Symbol, type, quantity, and price are required' });
    }

    if (!['buy', 'sell'].includes(type)) {
      return res.status(400).json({ error: 'Type must be "buy" or "sell"' });
    }

    if (quantity <= 0 || price <= 0) {
      return res.status(400).json({ error: 'Quantity and price must be positive numbers' });
    }

    // Create the transaction — user ID comes from the JWT (set by authMiddleware)
    const transaction = await Transaction.create({
      user: req.user.id,  // From JWT payload, not from request body (security!)
      symbol: symbol.toUpperCase(),
      type,
      quantity: Number(quantity),
      price: Number(price),
      // totalValue is calculated by the pre-save hook in Transaction.js
    });

    res.status(201).json({
      success: true,
      message: `${type.toUpperCase()} request for ${symbol.toUpperCase()} submitted successfully`,
      transaction,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Failed to create transaction' });
  }
};

// ─── GET MY TRANSACTIONS (User's own history) ────────────────
// GET /api/transactions/my
// Protected: user role
const getMyTransactions = async (req, res) => {
  try {
    // Find only transactions where user === logged-in user's ID
    const transactions = await Transaction.find({ user: req.user.id })
      .sort({ createdAt: -1 });  // Newest first

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch your transactions' });
  }
};

// ─── GET ALL TRANSACTIONS (Admin only) ───────────────────────
// GET /api/transactions/all
// Protected: admin role
const getAllTransactions = async (req, res) => {
  try {
    // .populate() joins User data: replaces user ObjectId with actual user document fields
    const transactions = await Transaction.find()
      .populate('user', 'name email')  // Only include name and email from User
      .sort({ createdAt: -1 });        // Newest first

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch all transactions' });
  }
};

// ─── UPDATE TRANSACTION STATUS (Admin approve/reject) ─────────
// PATCH /api/transactions/:id/status
// Protected: admin role
// Body: { status: "approved" | "rejected", adminNote: "Optional note" }
const updateTransactionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be "approved" or "rejected"' });
    }

    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Prevent re-processing already handled transactions
    if (transaction.status !== 'pending') {
      return res.status(400).json({
        error: `Transaction is already ${transaction.status}. Cannot change status again.`
      });
    }

    transaction.status = status;
    transaction.adminNote = adminNote || '';
    await transaction.save();

    res.status(200).json({
      success: true,
      message: `Transaction ${status} successfully`,
      transaction,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update transaction status' });
  }
};

// ─── GET ALL USERS (Admin only) ───────────────────────────────
// GET /api/transactions/users
// Admin panel: shows list of all registered users
const getAllUsers = async (req, res) => {
  try {
    const User = require('../models/User');
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

module.exports = {
  createTransaction,
  getMyTransactions,
  getAllTransactions,
  updateTransactionStatus,
  getAllUsers,
};
