const Budget = require("../models/Budget");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { monthSpending } = require("../utils/aggregations");

// Adds spending numbers to a budget document
const withUsage = async (budget, userId) => {
  const { total, byCategory } = await monthSpending(userId, budget.month, budget.year);
  const obj = budget.toObject();
  obj.spent = total;
  obj.remaining = obj.totalBudget - total;
  obj.percentUsed = obj.totalBudget ? Math.round((total / obj.totalBudget) * 1000) / 10 : 0;
  obj.exceeded = total > obj.totalBudget;
  obj.categoryUsage = (obj.categoryBudgets || []).map((c) => {
    const spent = byCategory[c.category] || 0;
    return {
      category: c.category,
      limit: c.limit,
      spent,
      remaining: c.limit - spent,
      percentUsed: c.limit ? Math.round((spent / c.limit) * 1000) / 10 : 0,
      exceeded: spent > c.limit,
    };
  });
  return obj;
};

// Remove duplicate categories (keep the last value)
const cleanCategoryBudgets = (list = []) => {
  const map = new Map();
  list.forEach((c) => map.set(c.category, Number(c.limit)));
  return [...map.entries()].map(([category, limit]) => ({ category, limit }));
};

// POST /api/budgets
exports.createBudget = asyncHandler(async (req, res) => {
  const { month, year, totalBudget, categoryBudgets } = req.body;
  const exists = await Budget.findOne({ userId: req.user._id, month, year });
  if (exists) throw new ApiError(409, "A budget for this month already exists. Edit it instead.");

  const budget = await Budget.create({
    userId: req.user._id,
    month,
    year,
    totalBudget,
    categoryBudgets: cleanCategoryBudgets(categoryBudgets),
  });
  res.status(201).json({ success: true, budget: await withUsage(budget, req.user._id) });
});

// GET /api/budgets?month=&year=
exports.getBudgets = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.month) filter.month = parseInt(req.query.month);
  if (req.query.year) filter.year = parseInt(req.query.year);

  const budgets = await Budget.find(filter).sort({ year: -1, month: -1 });
  const result = await Promise.all(budgets.map((b) => withUsage(b, req.user._id)));
  res.json({ success: true, count: result.length, budgets: result });
});

// PUT /api/budgets/:id
exports.updateBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({ _id: req.params.id, userId: req.user._id });
  if (!budget) throw new ApiError(404, "Budget not found");

  if (req.body.totalBudget !== undefined) budget.totalBudget = req.body.totalBudget;
  if (req.body.categoryBudgets !== undefined) {
    budget.categoryBudgets = cleanCategoryBudgets(req.body.categoryBudgets);
  }
  await budget.save();
  res.json({ success: true, budget: await withUsage(budget, req.user._id) });
});

// DELETE /api/budgets/:id
exports.deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!budget) throw new ApiError(404, "Budget not found");
  res.json({ success: true, message: "Budget deleted" });
});
