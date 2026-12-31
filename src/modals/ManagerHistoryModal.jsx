import { useState, useEffect } from "react";
import { db, PATHS } from "../firebase";
import { ref, onValue } from "firebase/database";
import { formatDate } from "../utils/formatters";
import InlineSpinner from "../components/InlineSpinner";

export default function ManagerHistoryModal({ league, season, onClose }) {
  const [history, setHistory] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const unsub = onValue(ref(db, PATHS.managerHistory(league, season)), snap => {
      const d = snap.val();
      setHistory(d ? Object.entries(d).map(([k, v]) => ({ id: k, ...v })).sort((a, b) => b.timestamp - a.timestamp) : []);
      setLoaded(true);
    }, () => setLoaded(true));
    return () => unsub();
  }, [league, season]);

  return (
    <div>
      <h3 style={{ color: "var(--accent)", fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.99rem", marginBottom: "20px" }}>📋 Manager History</h3>
      {!loaded && <InlineSpinner label="LOADING HISTORY..." padding="40px 20px" />}
      {loaded && !history.length && <div style={{ color: "var(--text)", textAlign: "center", padding: "40px" }}>No history yet.</div>}
      {history.map(h => (
        <div key={h.id} style={{ background: "var(--line)", border: "1px solid var(--line)", borderRadius: "14px", padding: "16px", marginBottom: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
            <span style={{ color: "var(--text)", fontWeight: 700 }}>{h.teamName}</span>
            <span style={{ color: "var(--accent)", fontFamily: "monospace", fontSize: "0.85rem" }}>{h.managerKey}</span>
          </div>
          <div style={{ color: "var(--text)", fontSize: "0.8rem" }}>{h.action} · {formatDate(new Date(h.timestamp).toISOString().split("T")[0])}</div>
        </div>
      ))}
      <button onClick={onClose} style={{ width: "100%", marginTop: "12px", padding: "14px", background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", color: "var(--text)", cursor: "pointer" }}>Close</button>
    </div>
  );
}
