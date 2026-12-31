import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import Navbar from "../components/Navbar";
import AdminManagerModal from "../modals/AdminManagerModal";
import { useAdmin } from "../context/AdminContext";
import { db, PATHS } from "../firebase";

const card = { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 14, padding: 12 };

export default function AdminProfilePage() {
  const { isAdmin, logoutAdmin } = useAdmin();
  const [accounts, setAccounts] = useState({});
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => onValue(ref(db, PATHS.accounts), s => setAccounts(s.val() || {})), []);

  const managers = Object.entries(accounts)
    .filter(([, a]) => a.role === "manager")
    .map(([uid, a]) => ({ uid, ...a }));
  const q = search.trim().toLowerCase();
  const shown = managers.filter(m => !q || `${m.username} ${m.team || ""}`.toLowerCase().includes(q));
  const open = managers.find(m => m.uid === selected);

  return (
    <div className="has-bottom">
      <Navbar />
      <div style={{ maxWidth: 520, margin: "0 auto", padding: 12 }}>
        {!isAdmin ? <p style={{ textAlign: "center", padding: 32 }}>Admin only. Open the menu and choose Admin Mode.</p> : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h2 style={{ fontSize: "var(--fs-lg)" }}>🛡️ Admin</h2>
              <button className="row" style={{ width: "auto", padding: "8px 14px" }} onClick={logoutAdmin}>Exit Admin</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
              {[["Managers", managers.length], ["Teams assigned", managers.filter(m => m.team).length]].map(([label, value]) => (
                <div key={label} style={{ ...card, textAlign: "center" }}>
                  <div style={{ fontSize: "var(--fs-xl)", fontWeight: 800 }}>{value}</div>
                  <small>{label}</small>
                </div>
              ))}
            </div>
            <input className="row" placeholder="Search manager or team…" value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 10 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {shown.map(m => (
                <button key={m.uid} className="row account" onClick={() => setSelected(m.uid)}>
                  {m.profilePhoto ? <img className="avatar" src={m.profilePhoto} alt="" /> : <span className="avatar">{m.username?.[0]}</span>}
                  <span>{m.username}<br /><small>{m.team || "No team"}</small></span>
                </button>
              ))}
              {!shown.length && <p style={{ textAlign: "center", opacity: 0.7 }}>No managers yet.</p>}
            </div>
          </>
        )}
      </div>
      {isAdmin && open && <AdminManagerModal key={`${open.uid}-${open.team}`} mgr={open} onClose={() => setSelected(null)} onSaved={() => {}} />}
    </div>
  );
}
