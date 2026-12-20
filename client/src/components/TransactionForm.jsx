import { useState } from "react";
import {
  EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS, toInputDate,
} from "../utils/format.js";

const empty = {
  title: "", amount: "", type: "expense", category: "Food",
  date: toInputDate(), description: "", paymentMethod: "Cash",
};

export default function TransactionForm({ initial, onSubmit, submitting, submitLabel = "Save transaction", onCancel }) {
  const [form, setForm] = useState(
    initial ? { ...empty, ...initial, date: toInputDate(initial.date) } : empty
  );
  const [errors, setErrors] = useState({});

  const categories = form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const setType = (type) => {
    const list = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((f) => ({ ...f, type, category: list.includes(f.category) ? f.category : list[0] }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    else if (form.title.length > 100) e.title = "Title cannot exceed 100 characters";
    if (form.amount === "" || isNaN(form.amount)) e.amount = "Enter a valid amount";
    else if (Number(form.amount) <= 0) e.amount = "Amount must be greater than 0";
    if (!form.date) e.date = "Date is required";
    if (form.description.length > 500) e.description = "Description cannot exceed 500 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit({ ...form, title: form.title.trim(), amount: Number(form.amount) });
  };

  const cls = (n) => `input ${errors[n] ? "invalid" : ""}`;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <div className="type-toggle">
          <button type="button" className={`income ${form.type === "income" ? "active" : ""}`} onClick={() => setType("income")}>Income</button>
          <button type="button" className={`expense ${form.type === "expense" ? "active" : ""}`} onClick={() => setType("expense")}>Expense</button>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="title">Title</label>
        <input id="title" className={cls("title")} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Grocery shopping" />
        {errors.title && <div className="field-error">{errors.title}</div>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="amount">Amount (₹)</label>
          <input id="amount" type="number" step="0.01" min="0" className={cls("amount")} value={form.amount} onChange={(e) => set("amount", e.target.value)} placeholder="0.00" />
          {errors.amount && <div className="field-error">{errors.amount}</div>}
        </div>
        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input id="date" type="date" className={cls("date")} value={form.date} onChange={(e) => set("date", e.target.value)} />
          {errors.date && <div className="field-error">{errors.date}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select id="category" className="input" value={form.category} onChange={(e) => set("category", e.target.value)}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="paymentMethod">Payment method</label>
          <select id="paymentMethod" className="input" value={form.paymentMethod} onChange={(e) => set("paymentMethod", e.target.value)}>
            {PAYMENT_METHODS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="description">Description (optional)</label>
        <textarea id="description" className={cls("description")} value={form.description} onChange={(e) => set("description", e.target.value)} />
        {errors.description && <div className="field-error">{errors.description}</div>}
      </div>

      <div className="modal-actions">
        {onCancel && <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
