import { useState } from "react";
import { db, PATHS } from "../firebase";
import { ref, set } from "firebase/database";

export default function AutoCalcModal({ league, season, team, matchLog, stats, onBack, onConfirm }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setSaving(true);
    setError("");
    try {
      const data = {
        name: team.name,
        p:   stats.p,
        w:   stats.w,
        d:   stats.d,
        l:   stats.l,
        gs:  stats.gs,
        gc:  stats.gc,
        gd:  stats.gd,
        pts: stats.pts,
      };
      await set(ref(db, `${PATHS.table(league, season)}/${team.key}`), data);
      onConfirm();
    } catch (e) {
      setError("Error saving: " + e.message);
      setSaving(false);
    }
  }

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: "var(--card)",
      display: "flex", flexDirection: "column",
      fontFamily: "'Inter', sans-serif",
      overflowY: "auto",
    }}>
      {/* Header */}
      <div style={{
        padding: "20px 20px 0",
        borderBottom: "1px solid var(--line)",
        paddingBottom: 16,
        position: "sticky", top: 0,
        background: "var(--card)",
        zIndex: 2,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
          <button onClick={onBack} style={{
            background: "none", border: "none",
            color: "var(--text)", cursor: "pointer",
            fontSize: "20px", padding: 0, lineHeight: 1,
          }}>←</button>
          <div>
            <div style={{ color: "var(--accent)", fontFamily: "'Bebas Neue', sans-serif", fontSize: "22px", letterSpacing: 1 }}>
              AUTO CALC — {team.name}
            </div>
            <div style={{ color: "var(--text)", fontSize: "12px" }}>
              {matchLog.length} match{matchLog.length !== 1 ? "es" : ""} found
            </div>
          </div>
        </div>
      </div>

      {/* Stats summary */}
      <div style={{ padding: "16px 20px 0" }}>
        <div style={{ color: "var(--text)", fontSize: "11px", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Calculated Stats</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 16 }}>
          {[
            ["P", stats.p], ["W", stats.w], ["D", stats.d], ["L", stats.l],
            ["GS", stats.gs], ["GC", stats.gc], ["GD", stats.gd], ["PTS", stats.pts],
          ].map(([label, val]) => (
            <div key={label} style={{
              background: "var(--line)",
              border: "1px solid var(--line)",
              borderRadius: 10, padding: "10px 6px",
              textAlign: "center",
            }}>
              <div style={{ color: "var(--text)", fontSize: "10px", marginBottom: 4 }}>{label}</div>
              <div style={{ color: "var(--accent)", fontFamily: "'Bebas Neue', sans-serif", fontSize: "22px" }}>{val}</div>
            </div>
          ))}
        </div>

        {/* Match log */}
        <div style={{ color: "var(--text)", fontSize: "11px", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Match Breakdown</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 100 }}>
          {matchLog.map((m, i) => {
            const outcomeColor = m.outcome === "W" ? "#22c55e" : m.outcome === "L" ? "#ef4444" : "#f59e0b";
            return (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 10,
                background: "var(--card)",
                border: `1px solid ${outcomeColor}22`,
                borderLeft: `3px solid ${outcomeColor}`,
                borderRadius: 8, padding: "10px 14px",
              }}>
                <span style={{ color: outcomeColor, fontWeight: 700, fontSize: "14px", minWidth: 20 }}>{m.outcome}</span>
                <span style={{ color: "var(--text)", fontSize: "11px", minWidth: 16 }}>{m.side}</span>
                <span style={{ color: "var(--text)", fontSize: "13px", flex: 1 }}>vs {m.opponent}</span>
                <span style={{ color: "var(--text)", fontSize: "13px", fontWeight: 600 }}>{m.score}</span>
                {m.type !== "Normal" && (
                  <span style={{
                    background: "var(--card)", borderRadius: 4,
                    padding: "2px 6px", color: "var(--text)", fontSize: "10px"
                  }}>{m.type}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom action bar */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0,
        padding: "16px 20px",
        background: "var(--card)",
        borderTop: "1px solid var(--line)",
        display: "flex", gap: 12, zIndex: 10,
      }}>
        {error && <div style={{ color: "#ef4444", fontSize: "12px", marginBottom: 8, width: "100%" }}>{error}</div>}
        <button onClick={onBack} style={{
          flex: 1, padding: "14px",
          background: "var(--card)",
          border: "1px solid var(--line)",
          borderRadius: 12, color: "var(--text)",
          fontWeight: 700, cursor: "pointer", fontSize: "14px",
        }}>← Back</button>
        <button onClick={handleConfirm} disabled={saving} style={{
          flex: 2, padding: "14px",
          background: saving ? "var(--line)" : "var(--accent)",
          border: "none", borderRadius: 12, color: "var(--text)",
          fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", fontSize: "14px",
        }}>{saving ? "Saving..." : "✅ Confirm & Save"}</button>
      </div>
    </div>
  );
}
