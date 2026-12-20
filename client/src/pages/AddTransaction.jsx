import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api.js";
import TransactionForm from "../components/TransactionForm.jsx";

export default function AddTransaction() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (data) => {
    setSubmitting(true);
    setError("");
    try {
      await api.post("/transactions", data);
      toast.success("Transaction added");
      navigate("/transactions");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Add transaction</h1>
          <p>Record a new income or expense.</p>
        </div>
      </div>
      <div className="card" style={{ maxWidth: 640 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <TransactionForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Add transaction" onCancel={() => navigate("/transactions")} />
      </div>
    </>
  );
}
