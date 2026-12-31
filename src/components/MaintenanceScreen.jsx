import BackgroundVideo from "./BackgroundVideo";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAdmin } from "../context/AdminContext";

const button = { padding: "12px 24px", background: "var(--accent)", color: "var(--on-accent)", border: "none", borderRadius: 999, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" };

export default function MaintenanceScreen({ variant }) {
  const { loginAdmin } = useAdmin();
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [email, setEmail] = useState("");
  const [key, setKey] = useState("");
  const [error, setError] = useState("");

  async function unlock() {
    const result = await loginAdmin(email.trim(), key);
    if (!result.success) setError(result.error);
  }

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center" }}>
      <BackgroundVideo />
      <h1 style={{ margin: 0 }}>{variant === "page" ? "This page is down for maintenance" : "Website down for maintenance"}</h1>
      <button style={button} onClick={() => navigate(variant === "page" ? "/" : "/calendar")}>
        {variant === "page" ? "Home" : "View Calendar"}
      </button>
      {!asking ? (
        <button style={{ ...button, background: "transparent", color: "var(--text)" }} onClick={() => setAsking(true)}>Admin</button>
      ) : (
        <>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Admin email"
            style={{ padding: 12, borderRadius: 12, border: "1px solid var(--line)", background: "var(--card)", color: "var(--text)", fontSize: "1rem" }} />
          <input type="password" value={key} onChange={e => setKey(e.target.value)} onKeyDown={e => e.key === "Enter" && unlock()} placeholder="Password"
            style={{ padding: 12, borderRadius: 12, border: "1px solid var(--line)", background: "var(--card)", color: "var(--text)", fontSize: "1rem" }} />
          {error && <div role="alert">{error}</div>}
          <button style={button} onClick={unlock}>Unlock</button>
        </>
      )}
    </div>
  );
}
