import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api.js";
import useDebounce from "../hooks/useDebounce.js";
import { ALL_CATEGORIES } from "../utils/format.js";
import Loading from "../components/Loading.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import TransactionTable from "../components/TransactionTable.jsx";

const initialFilters = { search: "", type: "", category: "", startDate: "", endDate: "" };

export default function Transactions() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(initialFilters);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(filters.search);
  const hasFilters = Object.values(filters).some(Boolean);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedSearch) params.search = debouncedSearch;
      ["type", "category", "startDate", "endDate"].forEach((k) => {
        if (filters[k]) params[k] = filters[k];
      });
      const res = await api.get("/transactions", { params });
      setTransactions(res.data.transactions);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.type, filters.category, filters.startDate, filters.endDate]);

  useEffect(() => { load(); }, [load]);

  const setF = (k, v) => setFilters((f) => ({ ...f, [k]: v }));

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/transactions/${toDelete._id}`);
      toast.success("Transaction deleted");
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Transactions</h1>
          <p>Search, filter, edit or delete your records.</p>
        </div>
        <Link to="/transactions/new" className="btn btn-primary">+ Add transaction</Link>
      </div>

      <div className="card">
        <div className="filters">
          <div className="form-group">
            <label htmlFor="search">Search</label>
            <input id="search" className="input" placeholder="Title or description" value={filters.search} onChange={(e) => setF("search", e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="ftype">Type</label>
            <select id="ftype" className="input" value={filters.type} onChange={(e) => setF("type", e.target.value)}>
              <option value="">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="fcat">Category</label>
            <select id="fcat" className="input" value={filters.category} onChange={(e) => setF("category", e.target.value)}>
              <option value="">All</option>
              {ALL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="from">From</label>
            <input id="from" type="date" className="input" value={filters.startDate} onChange={(e) => setF("startDate", e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="to">To</label>
            <input id="to" type="date" className="input" value={filters.endDate} onChange={(e) => setF("endDate", e.target.value)} />
          </div>
          <button className="btn btn-outline" onClick={() => setFilters(initialFilters)} disabled={!hasFilters}>Clear</button>
        </div>

        {loading ? (
          <Loading text="Loading transactions..." />
        ) : transactions.length === 0 ? (
          hasFilters ? (
            <EmptyState title="No matching transactions" message="Try changing or clearing your filters." />
          ) : (
            <EmptyState title="No transactions yet" message="Add your first income or expense to get started." actionText="Add transaction" actionTo="/transactions/new" />
          )
        ) : (
          <TransactionTable
            transactions={transactions}
            onEdit={(t) => navigate(`/transactions/${t._id}/edit`)}
            onDelete={setToDelete}
          />
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete transaction?"
        message={toDelete ? `"${toDelete.title}" will be permanently removed.` : ""}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </>
  );
}
