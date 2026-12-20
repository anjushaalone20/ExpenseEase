import { formatCurrency, formatDate } from "../utils/format.js";

export default function TransactionTable({ transactions, onEdit, onDelete }) {
  const showActions = onEdit || onDelete;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Date</th>
            <th>Payment</th>
            <th>Amount</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t._id}>
              <td>
                <div className="t-title">{t.title}</div>
                {t.description && <div className="t-sub">{t.description.slice(0, 50)}</div>}
              </td>
              <td><span className={`badge ${t.type}`}>{t.category}</span></td>
              <td>{formatDate(t.date)}</td>
              <td>{t.paymentMethod}</td>
              <td className={t.type === "income" ? "amount-income" : "amount-expense"}>
                {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
              </td>
              {showActions && (
                <td>
                  <div className="row-actions">
                    {onEdit && <button className="btn btn-outline btn-sm" onClick={() => onEdit(t)}>Edit</button>}
                    {onDelete && <button className="btn btn-outline btn-sm" onClick={() => onDelete(t)}>Delete</button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
