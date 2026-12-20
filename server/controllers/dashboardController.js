const Transaction = require("../models/Transaction");
const asyncHandler = require("../utils/asyncHandler");
const { toId, monthlySeries, categoryTotals } = require("../utils/aggregations");

// GET /api/dashboard/stats
exports.getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const sumBy = async (match) => {
    const rows = await Transaction.aggregate([
      { $match: { userId: toId(userId), ...match } },
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]);
    const get = (t) => rows.find((r) => r._id === t)?.total || 0;
    return { income: get("income"), expense: get("expense") };
  };

  const [allTime, thisMonth, recentTransactions, expenseByCategory, monthly] =
    await Promise.all([
      sumBy({}),
      sumBy({ date: { $gte: monthStart, $lt: nextMonth } }),
      Transaction.find({ userId }).sort({ date: -1, createdAt: -1 }).limit(5),
      categoryTotals(userId, monthStart, nextMonth),
      monthlySeries(userId, 6),
    ]);

  res.json({
    success: true,
    stats: {
      totalIncome: allTime.income,
      totalExpenses: allTime.expense,
      balance: allTime.income - allTime.expense,
      monthlySavings: thisMonth.income - thisMonth.expense,
      monthlyIncome: thisMonth.income,
      monthlyExpenses: thisMonth.expense,
    },
    recentTransactions,
    expenseByCategory,
    monthly,
  });
});
