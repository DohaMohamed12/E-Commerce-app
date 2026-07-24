require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");

const connectDB = require("./src/config/db");
const productRoutes = require("./src/routes/productRoutes");
const cartRoutes = require("./src/routes/cartRoutes");
const { errorHandler, notFoundHandler } = require("./src/middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

// --- Core middleware ---
app.use(cors());
app.use(express.json());

// --- Static frontend (demo storefront for the API) ---
app.use(express.static(path.join(__dirname, "public")));

// --- API routes ---
app.use("/api/products", productRoutes);
app.use("/api/carts", cartRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is running." });
});

// --- 404 for unmatched API routes ---
app.use("/api", notFoundHandler);

// --- Central error handler (must be last) ---
app.use(errorHandler);

async function start() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

start();
