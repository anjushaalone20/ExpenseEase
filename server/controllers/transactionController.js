const Transaction = require("../models/Transaction");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// POST /api/transactions
exports.createTransaction = asyncHandler(async (req, res) => {
  const { title, amount, type, category, date, description, paymentMethod } = req.body;
  const transaction = await Transaction.create({
    userId: req.user._id, // always taken from the token, never from the body
    title,
    amount,
    type,
    category,
    date,
    description,
    paymentMethod,
  });
  res.status(201).json({ success: true, transaction });
});

// GET /api/transactions?search=&type=&category=&startDate=&endDate=
exports.getTransactions = asyncHandler(async (req, res) => {
  const { search, type, category, startDate, endDate } = req.query;
  const filter = { userId: req.user._id };

  if (type) filter.type = type;
  if (category) filter.category = category;
  if (search) {
    const rx = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // include the whole end day
      filter.date.$lte = end;
    }
  }

  const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
  res.json({ success: true, count: transactions.length, transactions });
});

// GET /api/transactions/:id
exports.getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!transaction) throw new ApiError(404, "Transaction not found");
  res.json({ success: true, transaction });
});

// PUT /api/transactions/:id
exports.updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!transaction) throw new ApiError(404, "Transaction not found");

  const fields = ["title", "amount", "type", "category", "date", "description", "paymentMethod"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) transaction[f] = req.body[f];
  });
  await transaction.save(); // runs schema validation
  res.json({ success: true, transaction });
});

// DELETE /api/transactions/:id
exports.deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!transaction) throw new ApiError(404, "Transaction not found");
  res.json({ success: true, message: "Transaction deleted" });
});
