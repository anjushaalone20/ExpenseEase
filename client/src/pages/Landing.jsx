import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Landing() {
  const { user } = useAuth();
  return (
    <div>
      <nav className="land-nav">
        <div className="brand" style={{ padding: 0 }}><span className="brand-mark">E</span> ExpenseEase</div>
        <div className="actions">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary">Open dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Log in</Link>
              <Link to="/register" className="btn btn-primary">Sign up free</Link>
            </>
          )}
        </div>
      </nav>

      <section className="hero">
        <h1>Know where every rupee goes.</h1>
        <p>Record income and expenses, set monthly budgets, and see your spending habits in clear charts.</p>
        <div className="actions">
          <Link to={user ? "/dashboard" : "/register"} className="btn btn-primary">Start tracking</Link>
          {!user && <Link to="/login" className="btn btn-outline">I already have an account</Link>}
        </div>
      </section>

      <section className="features">
        <div className="feature"><h3>Track transactions</h3><p>Add income and expenses with categories and payment methods. Search and filter any time.</p></div>
        <div className="feature"><h3>Stay within budget</h3><p>Set a monthly budget and category limits. Progress bars warn you before you overspend.</p></div>
        <div className="feature"><h3>See the trends</h3><p>Monthly charts, category breakdowns and savings trends show how your habits change.</p></div>
      </section>

      <footer className="land-foot">ExpenseEase - a personal expense tracker built with the MERN stack.</footer>
    </div>
  );
}
