import { useAdmin } from "../context/AdminContext";

// The league title bar. The season buttons are in SeasonBar, below the countdowns.
export default function LeagueTableHeader({
  title,
  onMenuOpen, // callback for 3-dot menu
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, margin: "0 0 10px", position: "relative", minHeight: 28 }}>
      <span style={{ fontSize: "var(--fs-sm)", fontWeight: 800, letterSpacing: 2, textTransform: "uppercase" }}>{title}</span>
      {onMenuOpen && (
        <button onClick={onMenuOpen} aria-label="League admin"
          style={{ position: "absolute", right: 0, width: 32, height: 32, borderRadius: "50%", background: "var(--card)", border: "1px solid var(--line)", color: "var(--text)", cursor: "pointer" }}>⋯</button>
      )}
    </div>
  );
}

export function SeasonBar({ currentSeason, seasons, onPrev, onNext, onAdd, onRename, onSetActive, onDelete }) {
  const { isAdmin } = useAdmin();
  const idx = seasons.indexOf(currentSeason);

  return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <button
          onClick={onPrev}
          disabled={idx <= 0}
          style={{
            background: idx <= 0 ? "var(--line)" : "var(--accent)",
            border: "none", color: "var(--text)",
            width: 40, height: 40, borderRadius: "50%",
            fontSize: "1.2rem", cursor: idx <= 0 ? "not-allowed" : "pointer",
            opacity: idx <= 0 ? 0.3 : 1,
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s", flexShrink: 0,
          }}
        >‹</button>

        <span style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "1.1rem",
          letterSpacing: 2,
          color: "var(--text)",
          background: "var(--line)",
          border: "1px solid var(--line)",
          padding: "8px 20px",
          borderRadius: 30,
          whiteSpace: "nowrap",
          minWidth: 150,
          textAlign: "center",
        }}>
          Season {currentSeason}
        </span>

        <button
          onClick={onNext}
          disabled={idx >= seasons.length - 1}
          style={{
            background: idx >= seasons.length - 1 ? "var(--line)" : "var(--line)",
            border: "1px solid var(--line)",
            color: "var(--text)",
            width: 40, height: 40, borderRadius: "50%",
            fontSize: "1.2rem", cursor: idx >= seasons.length - 1 ? "not-allowed" : "pointer",
            opacity: idx >= seasons.length - 1 ? 0.3 : 1,
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s", flexShrink: 0,
          }}
        >›</button>

        </div>

        {/* Admin season controls */}
        {isAdmin && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
            {[["+ New", onAdd], ["Rename", onRename], ["Set Active", onSetActive]].map(([label, fn]) => (
              <button key={label} onClick={fn} style={{
                background: "var(--line)",
                border: "1px solid var(--line)",
                color: "var(--text)",
                padding: "5px 12px",
                borderRadius: 20,
                fontSize: "0.75rem",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
                whiteSpace: "nowrap",
              }}>{label}</button>
            ))}
            {onDelete && (
              <button onClick={onDelete} style={{
                background: "rgba(220,50,50,0.15)",
                border: "1px solid rgba(220,50,50,0.4)",
                color: "#ff6b6b",
                padding: "5px 12px",
                borderRadius: 20,
                fontSize: "0.75rem",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
                whiteSpace: "nowrap",
              }}>Delete</button>
            )}
          </div>
        )}
      </div>
  );
}
