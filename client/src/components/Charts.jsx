import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line,
} from "recharts";
import { formatCurrency } from "../utils/format.js";

const COLORS = [
  "#4f46e5", "#7c3aed", "#0ea5e9", "#0f9d6b", "#e0445a",
  "#d98a0b", "#14b8a6", "#ec4899", "#64748b", "#a78bfa",
];

const money = (v) => formatCurrency(v);
const short = (v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v);

function NoData() {
  return <div className="empty" style={{ padding: "90px 0" }}>No data to show yet</div>;
}

export function ExpensePieChart({ data }) {
  if (!data || data.length === 0) return <NoData />;
  return (
    <div className="chart-box">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="total" nameKey="category" innerRadius={60} outerRadius={100} paddingAngle={2}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={money} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function IncomeExpenseChart({ data }) {
  const has = data && data.some((d) => d.income || d.expense);
  if (!has) return <NoData />;
  return (
    <div className="chart-box">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6e6f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={short} tick={{ fontSize: 12 }} />
          <Tooltip formatter={money} />
          <Legend />
          <Bar dataKey="income" name="Income" fill="#0f9d6b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="expense" name="Expense" fill="#e0445a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyExpenseChart({ data }) {
  const has = data && data.some((d) => d.expense);
  if (!has) return <NoData />;
  return (
    <div className="chart-box">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6e6f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={short} tick={{ fontSize: 12 }} />
          <Tooltip formatter={money} />
          <Bar dataKey="expense" name="Expenses" fill="#4f46e5" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SavingsTrendChart({ data }) {
  const has = data && data.some((d) => d.income || d.expense);
  if (!has) return <NoData />;
  return (
    <div className="chart-box">
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6e6f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={short} tick={{ fontSize: 12 }} />
          <Tooltip formatter={money} />
          <Line type="monotone" dataKey="savings" name="Savings" stroke="#7c3aed" strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
