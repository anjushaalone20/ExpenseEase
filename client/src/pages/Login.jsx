import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.password) e.password = "Password is required";
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-side">
        <Link to="/" className="brand"><span className="brand-mark">E</span> ExpenseEase</Link>
        <div>
          <h2>Your budget, transactions and trends in one place.</h2>
          <p>Log in to pick up where you left off.</p>
        </div>
        <span />
      </div>
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <h1>Log in</h1>
          <p className="sub">Enter your email and password.</p>
          {serverError && <div className="alert alert-error">{serverError}</div>}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" className={`input ${errors.email ? "invalid" : ""}`} value={form.email} onChange={(e) => set("email", e.target.value)} />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" className={`input ${errors.password ? "invalid" : ""}`} value={form.password} onChange={(e) => set("password", e.target.value)} />
            {errors.password && <div className="field-error">{errors.password}</div>}
          </div>
          <button className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>
          <div className="auth-foot">New here? <Link to="/register">Create an account</Link></div>
        </form>
      </div>
    </div>
  );
}
