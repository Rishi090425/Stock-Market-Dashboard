/* ============================================================
   EXPLANATION: Transaction.js defines the schema for buy/sell orders.
   
   When a user wants to buy or sell a stock, we create a Transaction
   document in the database. Its status starts as "pending" until
   an admin reviews and either "approved" or "rejected" it.

   Fields:
   - user: Reference to the User who made the request (ObjectId ref)
   - symbol: Stock ticker (e.g., "AAPL")
   - type: "buy" or "sell"
   - quantity: Number of shares
   - price: Price per share at time of submission
   - totalValue: quantity × price (computed convenience field)
   - status: Starts as "pending", admin changes to "approved"/"rejected"
   - adminNote: Optional message from admin explaining decision
   - timestamps: Auto-added createdAt and updatedAt

   The 'ref: User' in the user field enables Mongoose's .populate()
   which lets us fetch full user data alongside transactions.
   ============================================================ */

const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,  // Links to a User document
      ref: 'User',                            // Enables populate()
      required: [true, 'User reference is required'],
    },
    symbol: {
      type: String,
      required: [true, 'Stock symbol is required'],
      uppercase: true,   // Always store as uppercase (AAPL not aapl)
      trim: true,
    },
    type: {
      type: String,
      enum: ['buy', 'sell'],   // Only these two transaction types
      required: [true, 'Transaction type (buy/sell) is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    price: {
      type: Number,
      required: [true, 'Price per share is required'],
      min: [0, 'Price cannot be negative'],
    },
    totalValue: {
      type: Number, // Stored for quick display — quantity * price
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',  // All new requests start as pending
    },
    adminNote: {
      type: String,
      default: '',   // Admin can add a note when approving/rejecting
      maxlength: [500, 'Admin note cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,  // Auto-creates createdAt and updatedAt
  }
);

// Pre-save hook: automatically calculate totalValue before saving
transactionSchema.pre('save', function (next) {
  this.totalValue = this.quantity * this.price;
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
