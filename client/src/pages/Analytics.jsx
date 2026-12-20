import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api.js";
import { formatCurrency } from "../utils/format.js";
import Loading from "../components/Loading.jsx";
import StatCard from "../components/StatCard.jsx";
import {
  ExpensePieChart, IncomeExpenseChart, MonthlyExpenseChart, SavingsTrendChart,
} from "../components/Charts.jsx";

export default function Analytics() {
  const [period, setPeriod] = useState("month"); // month | all
  const [monthly, setMonthly] = useState(null);
  const [cats, setCats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const now = new Date();
    const params = period === "month" ? { month: now.getMonth() + 1, year: now.getFullYear() } : {};
    Promise.all([
      api.get("/analytics/monthly", { params: { months: 12 } }),
      api.get("/analytics/categories", { params }),
    ])
      .then(([m, c]) => {
        setMonthly(m.data);
        setCats(c.data);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [period]);

  if (loading && !monthly) return <Loading text="Crunching your numbers..." />;
  if (!monthly) return <div className="alert alert-error">Could not load analytics.</div>;

  const s = monthly.summary;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Analytics</h1>
          <p>Understand your spending habits over time.</p>
        </div>
        <select className="input" style={{ width: "auto" }} aria-label="Category period" value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="month">Category data: this month</option>
          <option value="all">Category data: all time</option>
        </select>
      </div>

      <div className="grid-stats" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <StatCard label="Total transactions" value={s.totalTransactions} hint={`${s.incomeCount} income, ${s.expenseCount} expense`} />
        <StatCard variant="income" label="Average income" value={formatCurrency(s.averageIncome)} />
        <StatCard variant="expense" label="Average expense" value={formatCurrency(s.averageExpense)} />
        <StatCard variant="savings" label="Largest expense" value={s.largestExpense ? formatCurrency(s.largestExpense.amount) : "-"} hint={s.largestExpense ? `${s.largestExpense.title} (${s.largestExpense.category})` : "No expenses yet"} />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Monthly expenses</h3>
          <MonthlyExpenseChart data={monthly.series} />
        </div>
        <div className="card">
          <h3>Income vs expense</h3>
          <IncomeExpenseChart data={monthly.series} />
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Category-wise expenses</h3>
          <ExpensePieChart data={cats?.categories} />
        </div>
        <div className="card">
          <h3>Monthly savings trend</h3>
          <SavingsTrendChart data={monthly.series} />
        </div>
      </div>

      <div className="card">
        <h3>Category breakdown</h3>
        {!cats || cats.categories.length === 0 ? (
          <div className="empty">No expenses recorded for this period.</div>
        ) : (
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 420 }}>
              <thead><tr><th>Category</th><th>Transactions</th><th>Total</th><th>Share</th></tr></thead>
              <tbody>
                {cats.categories.map((c) => (
                  <tr key={c.category}>
                    <td className="t-title">{c.category}</td>
                    <td>{c.count}</td>
                    <td className="amount-expense">{formatCurrency(c.total)}</td>
                    <td>{c.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
