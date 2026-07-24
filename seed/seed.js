require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const Product = require("../src/models/Product");
const Cart = require("../src/models/Cart");
const products = require("./data");

async function seed() {
  try {
    await connectDB();

    console.log("Clearing existing products and carts...");
    await Product.deleteMany({});
    await Cart.deleteMany({});

    console.log(`Inserting ${products.length} sample products...`);
    await Product.insertMany(products);

    console.log("Seed complete: database is ready with sample data.");
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
}

seed();
