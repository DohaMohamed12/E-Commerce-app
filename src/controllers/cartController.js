const cartService = require("../services/cartService");

async function createCart(req, res, next) {
  try {
    const cart = await cartService.createCart();
    res.status(201).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

async function getCart(req, res, next) {
  try {
    const cart = await cartService.getCartById(req.params.id);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

async function addItem(req, res, next) {
  try {
    const { productId, quantity } = req.body;
    const cart = await cartService.addItemToCart(
      req.params.id,
      productId,
      Number(quantity) || 1
    );
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

async function removeItem(req, res, next) {
  try {
    const cart = await cartService.removeItemFromCart(
      req.params.id,
      req.params.productId
    );
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

module.exports = { createCart, getCart, addItem, removeItem };
