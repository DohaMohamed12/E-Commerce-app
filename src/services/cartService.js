const Cart = require("../models/Cart");
const Product = require("../models/Product");
const AppError = require("../middleware/AppError");

async function createCart() {
  return Cart.create({ items: [] });
}

async function getCartById(id) {
  const cart = await Cart.findById(id).populate("items.product");

  if (!cart) {
    throw new AppError(`No cart found with id ${id}`, 404);
  }

  return cart;
}

async function addItemToCart(cartId, productId, quantity = 1) {
  const cart = await Cart.findById(cartId);

  if (!cart) {
    throw new AppError(`No cart found with id ${cartId}`, 404);
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new AppError(`No product found with id ${productId}`, 404);
  }

  if (!Number.isFinite(quantity) || quantity < 1) {
    throw new AppError("Quantity must be a number of at least 1.", 400);
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();

  return cart.populate("items.product");
}

async function removeItemFromCart(cartId, productId) {
  const cart = await Cart.findById(cartId);

  if (!cart) {
    throw new AppError(`No cart found with id ${cartId}`, 404);
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  await cart.save();

  return cart.populate("items.product");
}

module.exports = {
  createCart,
  getCartById,
  addItemToCart,
  removeItemFromCart,
};
