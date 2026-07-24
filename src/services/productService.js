const Product = require("../models/Product");
const AppError = require("../middleware/AppError");

async function getAllProducts(filters = {}) {
  const query = {};

  if (filters.category) {
    query.category = filters.category.toLowerCase();
  }

  return Product.find(query).sort({ createdAt: -1 });
}

async function getProductById(id) {
  const product = await Product.findById(id);

  if (!product) {
    throw new AppError(`No product found with id ${id}`, 404);
  }

  return product;
}

async function createProduct(data) {
  return Product.create(data);
}

async function updateProduct(id, data) {
  const product = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new AppError(`No product found with id ${id}`, 404);
  }

  return product;
}

async function deleteProduct(id) {
  const product = await Product.findByIdAndDelete(id);

  if (!product) {
    throw new AppError(`No product found with id ${id}`, 404);
  }

  return product;
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
