import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api.js";
import { EXPENSE_CATEGORIES, MONTHS, formatCurrency } from "../utils/format.js";
import Loading from "../components/Loading.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import BudgetProgressBar from "../components/BudgetProgressBar.jsx";

export default function Budget() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState("");
  const [limits, setLimits] = useState({});
  const [errors, setErrors] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/budgets", { params: { month, year } });
      const b = res.data.budgets[0] || null;
      setBudget(b);
      setTotal(b ? String(b.totalBudget) : "");
      const l = {};
      (b?.categoryBudgets || []).forEach((c) => (l[c.category] = String(c.limit)));
      setLimits(l);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (ev) => {
    ev.preventDefault();
    setErrors("");
    if (total === "" || isNaN(total) || Number(total) < 0) {
      return setErrors("Enter a valid total budget (0 or more).");
    }
    const categoryBudgets = [];
    for (const cat of EXPENSE_CATEGORIES) {
      const v = limits[cat];
      if (v === undefined || v === "") continue;
      if (isNaN(v) || Number(v) < 0) return setErrors(`Invalid limit for ${cat}.`);
      categoryBudgets.push({ category: cat, limit: Number(v) });
    }
    setSaving(true);
    try {
      const body = { totalBudget: Number(total), categoryBudgets };
      if (budget) {
        await api.put(`/budgets/${budget._id}`, body);
        toast.success("Budget updated");
      } else {
        await api.post("/budgets", { ...body, month, year });
        toast.success("Budget created");
      }
      load();
    } catch (err) {
      setErrors(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/budgets/${budget._id}`);
      toast.success("Budget deleted");
      setConfirmDel(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Budget</h1>
          <p>Set a monthly budget and category limits.</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <select className="input" aria-label="Month" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <select className="input" aria-label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <Loading text="Loading budget..." />
      ) : (
        <div className="split">
          <div className="card">
            <h3>{budget ? "Edit" : "Set"} budget for {MONTHS[month - 1]} {year}</h3>
            <form onSubmit={handleSave} noValidate>
              {errors && <div className="alert alert-error">{errors}</div>}
              <div className="form-group">
                <label htmlFor="total">Total monthly budget (₹)</label>
                <input id="total" type="number" min="0" step="0.01" className="input" value={total} onChange={(e) => setTotal(e.target.value)} />
              </div>
              <label style={{ fontWeight: 600, fontSize: 13, display: "block", marginBottom: 10 }}>
                Category limits (optional)
              </label>
              <div className="cat-grid">
                {EXPENSE_CATEGORIES.map((c) => (
                  <div className="form-group" key={c}>
                    <label htmlFor={`cat-${c}`}>{c}</label>
                    <input id={`cat-${c}`} type="number" min="0" step="0.01" className="input" placeholder="No limit" value={limits[c] ?? ""} onChange={(e) => setLimits((l) => ({ ...l, [c]: e.target.value }))} />
                  </div>
                ))}
              </div>
              <div className="modal-actions" style={{ marginTop: 20 }}>
                {budget && <button type="button" className="btn btn-outline" onClick={() => setConfirmDel(true)}>Delete budget</button>}
                <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : budget ? "Save changes" : "Create budget"}</button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3>Budget usage</h3>
            {!budget ? (
              <div className="empty">
                <h3>No budget for this month</h3>
                <p>Set a total budget on the left to start tracking your spending.</p>
              </div>
            ) : (
              <>
                {budget.exceeded && (
                  <div className="alert alert-error">
                    You have exceeded your monthly budget by {formatCurrency(-budget.remaining)}.
                  </div>
                )}
                {!budget.exceeded && budget.percentUsed >= 80 && (
                  <div className="alert alert-warn">
                    You have used {budget.percentUsed}% of your budget. Only {formatCurrency(budget.remaining)} is left.
                  </div>
                )}
                <BudgetProgressBar label="Total budget" spent={budget.spent} limit={budget.totalBudget} />
                {budget.categoryUsage.length > 0 && <h3 style={{ marginTop: 24 }}>By category</h3>}
                {budget.categoryUsage.map((c) => (
                  <BudgetProgressBar key={c.category} label={c.category} spent={c.spent} limit={c.limit} />
                ))}
              </>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDel}
        title="Delete this budget?"
        message="Your transactions are not affected. Only the budget for this month is removed."
        onConfirm={handleDelete}
        onCancel={() => setConfirmDel(false)}
      />
    </>
  );
}
