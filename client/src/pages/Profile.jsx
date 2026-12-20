import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate } from "../utils/format.js";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const saveProfile = async (ev) => {
    ev.preventDefault();
    setProfileError("");
    if (profile.name.trim().length < 2) return setProfileError("Name must be at least 2 characters");
    if (!/^\S+@\S+\.\S+$/.test(profile.email)) return setProfileError("Enter a valid email address");
    setSavingProfile(true);
    try {
      const res = await api.put("/auth/profile", { name: profile.name.trim(), email: profile.email.trim() });
      setUser(res.data.user);
      toast.success("Profile updated");
    } catch (err) {
      setProfileError(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (ev) => {
    ev.preventDefault();
    setPwError("");
    if (!pw.currentPassword) return setPwError("Enter your current password");
    if (pw.newPassword.length < 6) return setPwError("New password must be at least 6 characters");
    if (pw.newPassword !== pw.confirm) return setPwError("New passwords do not match");
    setSavingPw(true);
    try {
      await api.put("/auth/password", { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success("Password changed");
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setPwError(getErrorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profile</h1>
          <p>Member since {formatDate(user.createdAt)}</p>
        </div>
        <button className="btn btn-outline" onClick={handleLogout}>Log out</button>
      </div>

      <div className="split">
        <div className="card">
          <h3>Personal information</h3>
          <form onSubmit={saveProfile} noValidate>
            {profileError && <div className="alert alert-error">{profileError}</div>}
            <div className="form-group">
              <label htmlFor="pname">Name</label>
              <input id="pname" className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="pemail">Email</label>
              <input id="pemail" type="email" className="input" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
            </div>
            <button className="btn btn-primary" disabled={savingProfile}>{savingProfile ? "Saving..." : "Save changes"}</button>
          </form>
        </div>

        <div className="card">
          <h3>Change password</h3>
          <form onSubmit={savePassword} noValidate>
            {pwError && <div className="alert alert-error">{pwError}</div>}
            <div className="form-group">
              <label htmlFor="cur">Current password</label>
              <input id="cur" type="password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="new">New password</label>
              <input id="new" type="password" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            </div>
            <div className="form-group">
              <label htmlFor="conf">Confirm new password</label>
              <input id="conf" type="password" className="input" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </div>
            <button className="btn btn-primary" disabled={savingPw}>{savingPw ? "Updating..." : "Update password"}</button>
          </form>
        </div>
      </div>
    </>
  );
}
