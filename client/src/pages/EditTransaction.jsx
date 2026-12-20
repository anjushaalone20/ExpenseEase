import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api.js";
import TransactionForm from "../components/TransactionForm.jsx";
import Loading from "../components/Loading.jsx";

export default function EditTransaction() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/transactions/${id}`)
      .then((res) => setTransaction(res.data.transaction))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    setError("");
    try {
      await api.put(`/transactions/${id}`, data);
      toast.success("Transaction updated");
      navigate("/transactions");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Edit transaction</h1>
          <p>Update the details below.</p>
        </div>
      </div>
      <div className="card" style={{ maxWidth: 640 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {transaction && (
          <TransactionForm initial={transaction} onSubmit={handleSubmit} submitting={submitting} submitLabel="Save changes" onCancel={() => navigate("/transactions")} />
        )}
      </div>
    </>
  );
}
