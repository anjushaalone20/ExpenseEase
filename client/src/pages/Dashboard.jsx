import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatCurrency } from "../utils/format.js";
import StatCard from "../components/StatCard.jsx";
import Loading from "../components/Loading.jsx";
import EmptyState from "../components/EmptyState.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import { ExpensePieChart, IncomeExpenseChart } from "../components/Charts.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then((res) => setData(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading text="Loading your dashboard..." />;
  if (!data) return <div className="alert alert-error">Could not load dashboard data.</div>;

  const { stats, recentTransactions, expenseByCategory, monthly } = data;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hello, {user.name.split(" ")[0]}</h1>
          <p>Here is your financial summary.</p>
        </div>
        <Link to="/transactions/new" className="btn btn-primary">+ Add transaction</Link>
      </div>

      <div className="grid-stats">
        <StatCard variant="featured" label="Current balance" value={formatCurrency(stats.balance)} hint="Total income minus total expenses" />
        <StatCard variant="income" label="Total income" value={formatCurrency(stats.totalIncome)} />
        <StatCard variant="expense" label="Total expenses" value={formatCurrency(stats.totalExpenses)} />
        <StatCard variant="savings" label="Savings this month" value={formatCurrency(stats.monthlySavings)} hint={`Income ${formatCurrency(stats.monthlyIncome)} - Expenses ${formatCurrency(stats.monthlyExpenses)}`} />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Expense distribution (this month)</h3>
          <ExpensePieChart data={expenseByCategory} />
        </div>
        <div className="card">
          <h3>Income vs expense (last 6 months)</h3>
          <IncomeExpenseChart data={monthly} />
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Recent transactions</h3>
          <Link to="/transactions">View all</Link>
        </div>
        {recentTransactions.length === 0 ? (
          <EmptyState title="No transactions yet" message="Add your first income or expense to see it here." actionText="Add transaction" actionTo="/transactions/new" />
        ) : (
          <TransactionTable transactions={recentTransactions} />
        )}
      </div>
    </>
  );
}
