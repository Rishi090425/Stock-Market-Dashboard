/* ============================================================
   EXPLANATION: User.js defines the Mongoose Schema for a User document.
   A schema is like a blueprint — it tells MongoDB what shape
   each user document must have.

   Fields:
   - name: The user's display name
   - email: Must be unique — used for login
   - password: Stored as a bcrypt HASH, never plain text
   - role: Either "user" or "admin" (default is "user")
   - watchlist: An array of stock ticker symbols (e.g., ["AAPL", "TSLA"])
   - timestamps: Mongoose automatically adds createdAt and updatedAt

   The model is what we use in controllers to query the database.
   mongoose.model('User', userSchema) registers this schema as
   the 'users' collection in MongoDB.
   ============================================================ */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,             // No two users can share the same email
      lowercase: true,          // Always stored in lowercase
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,            // Never returned in queries by default (security)
    },
    role: {
      type: String,
      enum: ['user', 'admin'], // Only these two values are allowed
      default: 'user',          // New users are regular users by default
    },
    watchlist: {
      type: [String],           // Array of stock symbols like ["AAPL", "TSLA"]
      default: [],
    },
  },
  {
    timestamps: true,           // Auto-creates createdAt and updatedAt fields
  }
);

// Export the model — it maps to the 'users' collection in MongoDB
module.exports = mongoose.model('User', userSchema);
