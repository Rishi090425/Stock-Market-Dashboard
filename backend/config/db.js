/* ============================================================
   EXPLANATION: db.js handles the MongoDB Atlas connection.
   - We use Mongoose, which is an ODM (Object Data Modeling) library
     that lets us define schemas and interact with MongoDB using JS objects.
   - mongoose.connect() takes the connection string from .env
   - If connection fails, we log the error and exit the process (process.exit(1))
   - This function is called once in server.js at startup
   ============================================================ */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
