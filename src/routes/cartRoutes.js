const express = require("express");
const {
  createCart,
  getCart,
  addItem,
  removeItem,
} = require("../controllers/cartController");

const router = express.Router();

router.post("/", createCart);
router.get("/:id", getCart);
router.post("/:id/items", addItem);
router.delete("/:id/items/:productId", removeItem);

module.exports = router;
