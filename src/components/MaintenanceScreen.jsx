import BackgroundVideo from "./BackgroundVideo";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import AdminCodeForm from "./AdminCodeForm";

const button = { padding: "12px 24px", background: "var(--accent)", color: "var(--on-accent)", border: "none", borderRadius: 999, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" };

export default function MaintenanceScreen({ variant }) {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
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
        <AdminCodeForm />
      )}
    </div>
  );
}
