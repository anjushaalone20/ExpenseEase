const mongoose = require("mongoose");
const { ALL_CATEGORIES, PAYMENT_METHODS } = require("../utils/constants");

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    type: {
      type: String,
      required: [true, "Type is required"],
      enum: { values: ["income", "expense"], message: "Type must be income or expense" },
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: { values: ALL_CATEGORIES, message: "Invalid category" },
    },
    date: { type: Date, required: [true, "Date is required"], default: Date.now },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    paymentMethod: {
      type: String,
      enum: { values: PAYMENT_METHODS, message: "Invalid payment method" },
      default: "Cash",
    },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, category: 1 });

module.exports = mongoose.model("Transaction", transactionSchema);
