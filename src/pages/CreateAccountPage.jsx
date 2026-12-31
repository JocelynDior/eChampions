import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TabBar from "../components/TabBar";
import { useAdmin } from "../context/AdminContext";


const inputStyle = {
  width: "100%",
  padding: "16px 19px",
  background: "var(--card)",
  backdropFilter: "blur(8px)",
  border: "1px solid var(--line)",
  borderRadius: "12px",
  color: "var(--text)",
  fontFamily: "'Inter', sans-serif",
  fontSize: "1.08rem",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s, box-shadow 0.2s",
};

const primaryBtn = {
  width: "100%",
  padding: "16px",
  background: "var(--accent)",
  border: "none",
  borderRadius: "12px",
  color: "var(--on-accent)",
  fontWeight: 700,
  fontSize: "1.08rem",
  cursor: "pointer",
  fontFamily: "'Inter', sans-serif",
  boxShadow: "0 4px 24px var(--line)",
  transition: "opacity 0.2s, transform 0.2s",
  marginTop: "6px",
};

const ghostBtn = {
  width: "100%",
  padding: "14px",
  background: "transparent",
  border: "1px solid var(--line)",
  borderRadius: "12px",
  color: "var(--text)",
  fontWeight: 600,
  fontSize: "0.99rem",
  cursor: "pointer",
  fontFamily: "'Inter', sans-serif",
  marginTop: "8px",
  transition: "background 0.2s",
};

const labelStyle = {
  display: "block",
  color: "var(--text)",
  fontSize: "0.85rem",
  fontWeight: 600,
  letterSpacing: "0.5px",
  marginBottom: "6px",
  textTransform: "uppercase",
};

function ManagerRegister({ onSwitch }) {
  const { registerManager } = useAdmin();
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "", username: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function set(field, val) { setForm(f => ({ ...f, [field]: val })); }

  async function handleSubmit() {
    setError("");
    if (!form.username.trim()) return setError("Username is required.");
    if (!form.email.trim()) return setError("Email is required.");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    setLoading(true);
    const res = await registerManager({ email: form.email.trim(), password: form.password, username: form.username.trim() });
    setLoading(false);
    if (res.success) navigate("/manager-profile");
    else setError(res.error);
  }

  return (
    <div style={{ animation: "fadeSlideIn 0.35s ease" }}>
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div style={{ fontSize: "4.05rem", marginBottom: "11px" }}>⚽</div>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.88rem", letterSpacing: "3px", color: "var(--accent)", margin: "0 0 6px" }}>Create Manager Account</h1>
        <p style={{ color: "var(--text)", fontSize: "0.95rem" }}>Join eChampions as a manager</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div><label style={labelStyle}>Username</label>
          <input value={form.username} onChange={e => set("username", e.target.value)} placeholder="Your manager name" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        <div><label style={labelStyle}>Email</label>
          <input type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="your@email.com" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        <div><label style={labelStyle}>Password</label>
          <input type="password" value={form.password} onChange={e => set("password", e.target.value)} placeholder="Min 6 characters" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        <div><label style={labelStyle}>Confirm Password</label>
          <input type="password" value={form.confirmPassword} onChange={e => set("confirmPassword", e.target.value)} placeholder="Repeat password" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        {error && <div style={{ background: "rgba(255,80,80,0.12)", border: "1px solid rgba(255,80,80,0.35)", borderRadius: "11px", padding: "11px 14px", color: "#ff6b6b", fontSize: "0.90rem", textAlign: "center", animation: "fadeSlideIn 0.2s ease" }}>{error}</div>}
        <button onClick={handleSubmit} disabled={loading} style={{ ...primaryBtn, opacity: loading ? 0.7 : 1 }}
          onMouseOver={e => { if (!loading) e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}>
          {loading ? "Creating Account…" : "Create Account"}
        </button>
        <div style={{ textAlign: "center", color: "var(--text)", fontSize: "0.90rem" }}>
          Already have an account?{" "}<span onClick={() => onSwitch("login")} style={{ color: "var(--accent)", cursor: "pointer", fontWeight: 600 }}>Sign In</span>
        </div>
      </div>
    </div>
  );
}

function ManagerLogin({ onSwitch }) {
  const { loginManager } = useAdmin();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function set(field, val) { setForm(f => ({ ...f, [field]: val })); }

  async function handleSubmit() {
    setError("");
    if (!form.email.trim() || !form.password) return setError("Please fill in all fields.");
    setLoading(true);
    const res = await loginManager({ email: form.email.trim(), password: form.password });
    setLoading(false);
    if (res.success) navigate("/manager-profile");
    else setError(res.error);
  }

  return (
    <div style={{ animation: "fadeSlideIn 0.35s ease" }}>
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div style={{ fontSize: "4.05rem", marginBottom: "11px" }}>🔑</div>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.88rem", letterSpacing: "3px", color: "var(--accent)", margin: "0 0 6px" }}>Manager Sign In</h1>
        <p style={{ color: "var(--text)", fontSize: "0.95rem" }}>Welcome back, manager</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div><label style={labelStyle}>Email</label>
          <input type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="your@email.com" style={inputStyle} onKeyDown={e => e.key === "Enter" && handleSubmit()}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        <div><label style={labelStyle}>Password</label>
          <input type="password" value={form.password} onChange={e => set("password", e.target.value)} placeholder="Your password" style={inputStyle} onKeyDown={e => e.key === "Enter" && handleSubmit()}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        {error && <div style={{ background: "rgba(255,80,80,0.12)", border: "1px solid rgba(255,80,80,0.35)", borderRadius: "11px", padding: "11px 14px", color: "#ff6b6b", fontSize: "0.90rem", textAlign: "center", animation: "fadeSlideIn 0.2s ease" }}>{error}</div>}
        <button onClick={handleSubmit} disabled={loading} style={{ ...primaryBtn, opacity: loading ? 0.7 : 1 }}
          onMouseOver={e => { if (!loading) e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}>
          {loading ? "Signing In…" : "Sign In"}
        </button>
        <div style={{ textAlign: "center", color: "var(--text)", fontSize: "0.90rem" }}>
          No account yet?{" "}<span onClick={() => onSwitch("register")} style={{ color: "var(--accent)", cursor: "pointer", fontWeight: 600 }}>Create Account</span>
        </div>
        <div style={{ textAlign: "center", marginTop: "3px" }}>
          <span onClick={() => onSwitch("admin")} style={{ color: "var(--text)", fontSize: "0.81rem", cursor: "pointer" }}>Admin? Click here</span>
        </div>
      </div>
    </div>
  );
}

function AdminLogin({ onSwitch }) {
  const { loginAdmin } = useAdmin();
  const [form, setForm] = useState({ key: "", email: "", username: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function set(field, val) { setForm(f => ({ ...f, [field]: val })); }

  async function handleSubmit() {
    setError("");
    if (!form.key.trim()) return setError("Admin key is required.");
    if (!form.email.trim()) return setError("Email is required.");
    if (!form.username.trim()) return setError("Username is required.");
    setLoading(true);
    const success = loginAdmin(form.key);
    setLoading(false);
    if (success) {
      localStorage.setItem("careerAdminProfile", JSON.stringify({ email: form.email.trim(), username: form.username.trim() }));
      navigate("/admin-profile");
    } else {
      setError("Invalid admin key.");
    }
  }

  return (
    <div style={{ animation: "fadeSlideIn 0.35s ease" }}>
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div style={{ fontSize: "4.05rem", marginBottom: "11px" }}>🛡️</div>
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "2.88rem", letterSpacing: "3px", color: "var(--accent)", margin: "0 0 6px" }}>Admin Access</h1>
        <p style={{ color: "var(--text)", fontSize: "0.95rem" }}>Restricted — admin credentials required</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div><label style={labelStyle}>Admin Key</label>
          <input type="password" value={form.key} onChange={e => set("key", e.target.value)} placeholder="Enter admin key" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        <div><label style={labelStyle}>Email</label>
          <input type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="admin@email.com" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        <div><label style={labelStyle}>Username</label>
          <input value={form.username} onChange={e => set("username", e.target.value)} placeholder="Admin display name" style={inputStyle}
            onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--line)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--line)"; e.target.style.boxShadow = "none"; }} />
        </div>
        {error && <div style={{ background: "rgba(255,80,80,0.12)", border: "1px solid rgba(255,80,80,0.35)", borderRadius: "11px", padding: "11px 14px", color: "#ff6b6b", fontSize: "0.90rem", textAlign: "center", animation: "fadeSlideIn 0.2s ease" }}>{error}</div>}
        <button onClick={handleSubmit} disabled={loading} style={{ ...primaryBtn, opacity: loading ? 0.7 : 1 }}
          onMouseOver={e => { if (!loading) e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}>
          {loading ? "Verifying…" : "Enter Admin Mode"}
        </button>
        <button onClick={() => onSwitch("login")} style={ghostBtn}
          onMouseOver={e => e.currentTarget.style.background = "var(--line)"}
          onMouseOut={e => e.currentTarget.style.background = "transparent"}>
          ← Back to Manager Login
        </button>
      </div>
    </div>
  );
}

export default function CreateAccountPage() {
  const [view, setView] = useState("register");

  return (
    <div style={{ minHeight: "100dvh", background: "transparent", fontFamily: "'Inter', sans-serif" }}>
      <header style={{ background: "var(--accent)", color: "var(--on-accent)", padding: 16, fontWeight: 800, fontSize: "0.80rem" }}><a href="/" style={{ color: "inherit", textDecoration: "none" }}>eChampions</a></header>
      <div style={{ width: "100%", padding: "32px 19px 64px", boxSizing: "border-box", maxWidth: "1400px", margin: "0 auto" }}>
        <TabBar
          tabs={[{ id: "register", label: "Register" }, { id: "login", label: "Sign In" }, { id: "admin", label: "Admin" }]}
          activeTab={view}
          onTabChange={setView}
        />

        {/* Card */}
        <div style={{ background: "var(--card)", backdropFilter: "blur(24px)", border: "1px solid var(--line)", borderRadius: "22px", padding: "38px 32px", boxShadow: "0 8px 48px rgba(0,0,0,0.4), inset 0 1px 0 var(--card)" }}>
          {view === "register" && <ManagerRegister onSwitch={setView} />}
          {view === "login" && <ManagerLogin onSwitch={setView} />}
          {view === "admin" && <AdminLogin onSwitch={setView} />}
        </div>
      </div>
      <style>{`@keyframes fadeSlideIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}
