const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "A product must have a name."],
      trim: true,
      maxlength: [120, "Product name cannot exceed 120 characters."],
    },
    price: {
      type: Number,
      required: [true, "A product must have a price."],
      min: [0, "Price cannot be negative."],
    },
    description: {
      type: String,
      required: [true, "A product must have a description."],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters."],
    },
    category: {
      type: String,
      required: [true, "A product must have a category."],
      trim: true,
      lowercase: true,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative."],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Product", productSchema);
