const Transaction = require("../models/Transaction");
const asyncHandler = require("../utils/asyncHandler");
const { toId, monthlySeries, categoryTotals } = require("../utils/aggregations");

// GET /api/analytics/monthly?months=12
exports.getMonthly = asyncHandler(async (req, res) => {
  const months = Math.min(Math.max(parseInt(req.query.months) || 12, 1), 24);
  const userId = req.user._id;

  const [series, counts, largest] = await Promise.all([
    monthlySeries(userId, months),
    Transaction.aggregate([
      { $match: { userId: toId(userId) } },
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 },
          total: { $sum: "$amount" },
          avg: { $avg: "$amount" },
        },
      },
    ]),
    Transaction.findOne({ userId, type: "expense" }).sort({ amount: -1 }),
  ]);

  const get = (t) => counts.find((c) => c._id === t) || { count: 0, total: 0, avg: 0 };
  const income = get("income");
  const expense = get("expense");

  res.json({
    success: true,
    series,
    summary: {
      totalTransactions: income.count + expense.count,
      incomeCount: income.count,
      expenseCount: expense.count,
      averageIncome: income.avg || 0,
      averageExpense: expense.avg || 0,
      largestExpense: largest
        ? { title: largest.title, amount: largest.amount, category: largest.category }
        : null,
    },
  });
});

// GET /api/analytics/categories?month=&year=   (omit both for all time)
exports.getCategories = asyncHandler(async (req, res) => {
  const month = parseInt(req.query.month);
  const year = parseInt(req.query.year);
  let start, end;
  if (month && year) {
    start = new Date(year, month - 1, 1);
    end = new Date(year, month, 1);
  }
  const categories = await categoryTotals(req.user._id, start, end);
  const total = categories.reduce((s, c) => s + c.total, 0);
  res.json({
    success: true,
    total,
    categories: categories.map((c) => ({
      ...c,
      percentage: total ? Math.round((c.total / total) * 1000) / 10 : 0,
    })),
  });
});
