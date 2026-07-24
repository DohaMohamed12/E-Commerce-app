const mongoose = require("mongoose");

/**
 * Opens the connection to the local MongoDB instance.
 * The URI is read from the environment so the codebase never
 * hardcodes where the database actually lives.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not defined. Check your .env file.");
  }

  await mongoose.connect(uri);

  console.log(`Database connected: ${mongoose.connection.name}`);
}

module.exports = connectDB;
