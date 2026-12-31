import { useState, useEffect } from "react";
import { ref } from "firebase/database";
import { db } from "../firebase";
import { getTeamIcon } from "../utils/teamIcons";
import { onCached } from "../utils/cache";

const COLOURS = { W: "#22c55e", L: "#ef4444", D: "#6b7280" };
const HEADS = ["P", "W", "D", "L", "GS", "GC", "GD", "Pts"];
const cols = "16px minmax(0,1fr) repeat(8, 22px)";
const row = { display: "grid", gridTemplateColumns: cols, alignItems: "center", columnGap: 2, padding: "8px 2px", borderBottom: "1px solid var(--line)", textAlign: "center", fontSize: "0.7rem" };

const stats = t => {
  const gs = t.gs ?? t.goalsFor ?? 0, gc = t.gc ?? t.goalsAgainst ?? 0;
  return [t.p ?? t.played ?? 0, t.w ?? t.won ?? 0, t.d ?? t.drawn ?? 0, t.l ?? t.lost ?? 0, gs, gc, t.gd ?? gs - gc, t.pts ?? t.points ?? 0];
};

function formOf(results, name) {
  return results
    .filter(r => r.homeTeam === name || r.awayTeam === name)
    .sort((a, b) => (a.submittedAt || 0) - (b.submittedAt || 0))
    .slice(-5)
    .map(r => {
      if (r.forfeitType === "no_contest") return "L";
      const home = r.homeTeam === name;
      const diff = (home ? r.homeScore - r.awayScore : r.awayScore - r.homeScore) || 0;
      return diff > 0 ? "W" : diff < 0 ? "L" : "D";
    });
}

export default function LeagueTable({ league, teams = [], results = [], onEdit, onDelete }) {
  const [links, setLinks] = useState({});
  const [zones, setZones] = useState([]);
  const [lines, setLines] = useState([]);

  useEffect(() => {
    const a = onCached(ref(db, `career_${league}_settings/teamLinks`), s => setLinks(s.val() || {}));
    const b = onCached(ref(db, `career_${league}_settings/zones`), s => {
      setZones(s.val()?.colorZones || []);
      setLines(s.val()?.dashedLines || []);
    });
    return () => { a(); b(); };
  }, [league]);

  const sorted = [...teams].sort((a, b) => {
    const x = stats(a), y = stats(b);
    return y[7] - x[7] || y[6] - x[6] || y[4] - x[4];
  });

  if (!sorted.length) return <p style={{ textAlign: "center" }}>No teams yet</p>;

  return (
    <div>
      <div style={{ ...row, fontWeight: 700 }}>
        <span>#</span><span style={{ textAlign: "left" }}>Club</span>
        {HEADS.map(h => <span key={h}>{h}</span>)}
      </div>
      {sorted.map((team, i) => {
        const rank = i + 1;
        const zone = zones.find(z => rank >= z.from && rank <= z.to);
        const icon = getTeamIcon(team.name) || (links[team.name] && getTeamIcon(links[team.name]));
        const form = formOf(results, team.name);
        return (
          <div key={team.key || i}>
            <div style={{ ...row, boxShadow: zone ? `inset 3px 0 ${zone.color}` : "none" }}>
              <span>{rank}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 4, textAlign: "left", minWidth: 0 }}>
                {icon && <img src={icon} alt="" style={{ width: 22, height: 22, objectFit: "contain", flex: "none" }} />}
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontWeight: 700, overflowWrap: "anywhere" }}>{team.name}</span>
                  <span style={{ display: "flex", gap: 2, marginTop: 2 }}>
                    {[0, 1, 2, 3, 4].map(n => (
                      <span key={n} style={{ width: 11, height: 11, borderRadius: "50%", background: COLOURS[form[n]] || COLOURS.D, color: "#fff", fontSize: 7, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {form[n] === "W" || form[n] === "L" ? form[n] : "–"}
                      </span>
                    ))}
                  </span>
                </span>
              </span>
              {stats(team).map((v, n) => <span key={n} style={{ fontWeight: n === 7 ? 800 : 400 }}>{v}</span>)}
            </div>
            {(onEdit || onDelete) && (
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", padding: 4 }}>
                {onEdit && <button onClick={() => onEdit(team)} aria-label={`Edit ${team.name}`}>✏️</button>}
                {onDelete && <button onClick={() => onDelete(team.key)} aria-label={`Delete ${team.name}`}>🗑️</button>}
              </div>
            )}
            {lines.some(d => d.afterPosition === rank) && <div style={{ borderTop: "2px dashed var(--line)" }} />}
          </div>
        );
      })}
      {zones.map((z, i) => <small key={i} style={{ display: "block", borderLeft: `3px solid ${z.color}`, paddingLeft: 6, marginTop: 4 }}>{z.from}–{z.to}: {z.label}</small>)}
    </div>
  );
}
