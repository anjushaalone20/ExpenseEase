const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

const toId = (id) => new mongoose.Types.ObjectId(id);

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// Income / expense / savings for each of the last N months (zero-filled)
const monthlySeries = async (userId, months = 6) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

  const rows = await Transaction.aggregate([
    { $match: { userId: toId(userId), date: { $gte: start } } },
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
  ]);

  const series = [];
  for (let i = 0; i < months; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const find = (type) =>
      rows.find(
        (r) => r._id.year === year && r._id.month === month && r._id.type === type
      )?.total || 0;
    const income = find("income");
    const expense = find("expense");
    series.push({
      label: `${MONTH_NAMES[month - 1]} ${String(year).slice(2)}`,
      year,
      month,
      income,
      expense,
      savings: income - expense,
    });
  }
  return series;
};

// Expense totals grouped by category within [start, end)
const categoryTotals = async (userId, start, end) => {
  const match = { userId: toId(userId), type: "expense" };
  if (start || end) {
    match.date = {};
    if (start) match.date.$gte = start;
    if (end) match.date.$lt = end;
  }
  const rows = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  return rows.map((r) => ({ category: r._id, total: r.total, count: r.count }));
};

// Total spending for one month, plus per-category breakdown
const monthSpending = async (userId, month, year) => {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  const rows = await categoryTotals(userId, start, end);
  const byCategory = {};
  let total = 0;
  rows.forEach((r) => {
    byCategory[r.category] = r.total;
    total += r.total;
  });
  return { total, byCategory };
};

module.exports = { toId, monthlySeries, categoryTotals, monthSpending };
