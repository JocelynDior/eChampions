import { useState, useEffect, useRef } from "react";
import { db } from "../firebase";
import { ref, onValue } from "firebase/database";
import { useAdmin } from "../context/AdminContext";
import Modal from "./Modal";
import MatchDetailsModal from "../modals/MatchDetailsModal";
// UEFA version of ResultsList (Champions / Europa / Conference): a copy of the original with
//  • a stage tag under knockout results,
//  • the knockout stage image under the filter,
//  • team names compared ignoring capitals (BAYERN = Bayern) in the filter.
import { getTeamIcon } from "../utils/teamIcons";
import UefaStageBanner from "./UefaStageBanner";
import { onCached } from "../utils/cache";

const GLASS = {
  background: "var(--card)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  border: "1px solid var(--line)",
};

const BATCH = 5;

function TeamBadge({ teamName, iconUrl, size = 40 }) {
  if (iconUrl) return <img src={iconUrl} alt={teamName} style={{ width: size, height: size, objectFit: "contain" }} onError={e => { e.target.style.display = "none"; }} />;
  const initials = (teamName || "?").split(" ").map(w => w[0]).join("").slice(0, 3).toUpperCase();
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "var(--card)", border: "2px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.77rem", color: "var(--text)" }}>{initials}</span>
    </div>
  );
}

function ScoreDisplay({ r }) {
  const isNoContest = r.forfeitType === "no_contest";
  const isForfeit = r.forfeitType && r.forfeitType !== "none" && !isNoContest;
  if (isNoContest) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.2rem", whiteSpace: "nowrap", color: "#ffaaaa", letterSpacing: 4, background: "rgba(0,0,0,0.6)", padding: "7px 10px", borderRadius: 60, border: "2px solid rgba(255,170,170,0.5)" }}>F — F</div>
      <span style={{ color: "rgba(255,170,170,0.7)", fontSize: "0.78rem", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>No Contest</span>
    </div>
  );
  if (isForfeit) {
    const homeWon = (r.homeScore || 0) > (r.awayScore || 0);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.76rem", color: "var(--text)", letterSpacing: 4, background: "rgba(0,0,0,0.3)", padding: "14px 36px", borderRadius: 60, border: "2px solid rgba(255,165,0,0.4)" }}>
          {r.homeScore ?? 3} — {r.awayScore ?? 0}
        </div>
        <span style={{ color: "#FFB347", fontSize: "0.78rem", fontWeight: 700, letterSpacing: 1, background: "rgba(255,165,0,0.12)", border: "1px solid rgba(255,165,0,0.3)", padding: "3px 14px", borderRadius: 20 }}>
          {homeWon ? r.homeTeam : r.awayTeam} win (F)
        </span>
      </div>
    );
  }
  return (
    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.6rem", whiteSpace: "nowrap", color: "var(--text)", letterSpacing: 1, background: "rgba(0,0,0,0.3)", padding: "7px 10px", borderRadius: 60, border: "2px solid var(--text)" }}>
      {r.homeScore} — {r.awayScore}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ textAlign: "center", padding: "80px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ width: 48, height: 48, border: "4px solid var(--line)", borderTop: "4px solid var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <span style={{ color: "var(--text)", fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.2rem", letterSpacing: 2 }}>Loading Results...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Filter Popup ──────────────────────────────────────────────────────────────
function FilterPopup({ allTeams, filterTeam, setFilterTeam, filterDate, setFilterDate, onClear, onClose }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      display: "flex", alignItems: "flex-start", justifyContent: "flex-end",
    }} onClick={onClose}>
      <div
        style={{
          marginTop: 70, marginRight: 20,
          background: "rgba(10,0,25,0.97)",
          border: "1px solid var(--line)",
          borderRadius: 18, padding: "20px 20px",
          minWidth: 280,
          backdropFilter: "blur(20px)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ color: "var(--accent)", fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.77rem", letterSpacing: 2, marginBottom: 16 }}>🔍 Filter Results</div>

        <label style={{ color: "var(--text)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 6 }}>Team</label>
        <select
          value={filterTeam}
          onChange={e => setFilterTeam(e.target.value)}
          style={{ width: "100%", padding: "10px 12px", background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--text)", fontFamily: "inherit", fontSize: "0.9rem", outline: "none", marginBottom: 14, cursor: "pointer" }}
        >
          <option value="">All Teams</option>
          {allTeams.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        <label style={{ color: "var(--text)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 6 }}>Date</label>
        <input
          type="date"
          value={filterDate}
          onChange={e => setFilterDate(e.target.value)}
          style={{ width: "100%", padding: "10px 12px", background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--text)", fontFamily: "inherit", fontSize: "0.9rem", outline: "none", marginBottom: 16, boxSizing: "border-box" }}
        />

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onClear}
            style={{ flex: 1, padding: "10px 0", background: "var(--card)", border: "1px solid var(--text)", borderRadius: 10, color: "var(--text)", cursor: "pointer", fontSize: "0.9rem" }}
          >
            Clear
          </button>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: "10px 0", background: "var(--accent)", border: "none", borderRadius: 10, color: "var(--on-accent)", cursor: "pointer", fontWeight: 700, fontSize: "0.9rem" }}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UefaResultsList({ league, season, onEdit, onDelete }) {
  const { isAdmin, teamIconsCache } = useAdmin();
  const [allResults, setAllResults] = useState([]);
  const [visibleCount, setVisibleCount] = useState(BATCH);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fullyLoaded, setFullyLoaded] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [badges, setBadges] = useState({});
  const [teamLinks, setTeamLinks] = useState({});
  const [selectedResult, setSelectedResult] = useState(null);
  const [showFilter, setShowFilter] = useState(false);
  const [filterTeam, setFilterTeam] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const timerRef = useRef(null);

  useEffect(() => {
    setInitialLoading(true);
    const unsub = onCached(ref(db, `career_${league}/seasons/season_${season}/results`), snap => {
      const d = snap.val();
      const list = d ? Object.entries(d).map(([k, v]) => ({ key: k, ...v })) : [];
      list.sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0) || (b.date || "").localeCompare(a.date || ""));
      setAllResults(list);
      setVisibleCount(BATCH);
      setFullyLoaded(false);
      setInitialLoading(false);
    });
    return () => unsub();
  }, [league, season]);

  useEffect(() => {
    const unsub = onValue(ref(db, "career_team_management"), snap => {
      const d = snap.val() || {};
      const map = {};
      Object.entries(d).forEach(([teamName, val]) => {
        if (val?.info?.badge) map[teamName] = val.info.badge;
      });
      setBadges(map);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!league) return;
    const unsub = onCached(ref(db, `career_${league}_settings/teamLinks`), snap => {
      setTeamLinks(snap.val() || {});
    });
    return () => unsub();
  }, [league]);

  const combined = { ...teamIconsCache, ...badges };
  // Case/space-insensitive logo lookup (exact name first, then normalized)
  const normName = (s) => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
  const lowerIcons = {};
  Object.entries(combined).forEach(([k, v]) => { if (v) lowerIcons[normName(k)] = v; });
  const directIcon = (name) => combined[name] || lowerIcons[normName(name)] || getTeamIcon(name);
  const iconFor = (name) => {
    if (!name) return undefined;
    const direct = directIcon(name);
    if (direct) return direct;
    const n = normName(name);
    // Forward link: this name is linked to another team name
    const fwd = Object.entries(teamLinks).find(([k]) => normName(k) === n);
    if (fwd) { const i = directIcon(fwd[1]); if (i) return i; }
    // Reverse link: another team name is linked to this one
    const rev = Object.entries(teamLinks).find(([, v]) => normName(v) === n);
    if (rev) { const i = directIcon(rev[0]); if (i) return i; }
    return undefined;
  };

  // Get all unique team names for filter dropdown
  // BAYERN and Bayern are one team: listed once, filtered together
  const allTeams = (() => {
    const seen = new Map();
    for (const r of allResults) {
      for (const n of [r.homeTeam, r.awayTeam]) {
        if (n && !seen.has(normName(n))) seen.set(normName(n), n);
      }
    }
    return [...seen.values()].sort();
  })();

  // Apply filters
  const filtered = allResults.filter(r => {
    if (filterTeam && normName(r.homeTeam) !== normName(filterTeam) && normName(r.awayTeam) !== normName(filterTeam)) return false;
    if (filterDate && r.date !== filterDate) return false;
    return true;
  });

  const activeFilterCount = [filterTeam, filterDate].filter(Boolean).length;

  useEffect(() => {
    if (filtered.length === 0) { setFullyLoaded(true); return; }
    if (visibleCount >= filtered.length) { setFullyLoaded(true); setLoadingMore(false); return; }
    setLoadingMore(true);
    timerRef.current = setTimeout(() => {
      setVisibleCount(prev => {
        const next = prev + BATCH;
        if (next >= filtered.length) setFullyLoaded(true);
        return next;
      });
      setLoadingMore(false);
    }, 600);
    return () => clearTimeout(timerRef.current);
  }, [visibleCount, filtered.length]);

  // Reset visible count when filter changes
  useEffect(() => {
    setVisibleCount(BATCH);
    setFullyLoaded(false);
  }, [filterTeam, filterDate]);

  const visible = filtered.slice(0, visibleCount);

  if (initialLoading) return <Spinner />;

  if (!allResults.length && fullyLoaded) {
    return (
      <div>
        <UefaStageBanner league={league} />
        <div style={{ textAlign: "center", padding: "80px 20px", color: "var(--text)" }}>
          <div style={{ fontSize: "3rem", marginBottom: 12 }}>🏆</div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.99rem", letterSpacing: 3 }}>No Results Yet</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Filter bar — sits above results list */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14, position: "relative" }}>
        <button
          onClick={() => setShowFilter(v => !v)}
          style={{
            background: activeFilterCount > 0 ? "var(--line)" : "var(--card)",
            border: `1px solid ${activeFilterCount > 0 ? "var(--accent)" : "var(--text)"}`,
            borderRadius: 30, color: "var(--text)", padding: "10px 20px",
            cursor: "pointer", fontFamily: "inherit", fontSize: "0.9rem",
            display: "flex", alignItems: "center", gap: 8,
          }}
        >
          🔍 Filter {activeFilterCount > 0 && <span style={{ background: "var(--accent)", borderRadius: "50%", width: 20, height: 20, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700 }}>{activeFilterCount}</span>}
        </button>
      </div>

      {showFilter && (
        <FilterPopup
          allTeams={allTeams}
          filterTeam={filterTeam}
          setFilterTeam={setFilterTeam}
          filterDate={filterDate}
          setFilterDate={setFilterDate}
          onClear={() => { setFilterTeam(""); setFilterDate(""); }}
          onClose={() => setShowFilter(false)}
        />
      )}

      {/* Knockout stage image — under the filter, above the latest result */}
      <UefaStageBanner league={league} />

      {filtered.length === 0 && !initialLoading && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text)" }}>
          <div style={{ fontSize: "1.38rem", marginBottom: 12 }}>🔍</div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.88rem", letterSpacing: 2 }}>No Results Match Filter</div>
          <button onClick={() => { setFilterTeam(""); setFilterDate(""); }} style={{ marginTop: 14, background: "var(--line)", border: "1px solid var(--line)", borderRadius: 30, color: "var(--accent)", padding: "10px 24px", cursor: "pointer", fontFamily: "inherit" }}>Clear Filters</button>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {visible.map(r => {
          const isNoContest = r.forfeitType === "no_contest";
          const homeScorers = r.goalScorers?.home || [];
          const awayScorers = r.goalScorers?.away || [];

          return (
            <div
              key={r.key}
              onClick={() => setSelectedResult(r)}
              style={{ borderRadius: 32, overflow: "hidden", transition: "all 0.2s", cursor: "pointer", position: "relative", ...GLASS }}
              onMouseOver={e => e.currentTarget.style.background = "var(--line)"}
              onMouseOut={e => e.currentTarget.style.background = GLASS.background}
            >
              <div style={{ position: "absolute", top: 12, right: 16, color: "var(--text)", fontSize: "0.7rem", letterSpacing: 1, zIndex: 2 }}>TAP FOR DETAILS</div>

              <div style={{ padding: "32px 10px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                  <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
                    <TeamBadge teamName={r.homeTeam} iconUrl={iconFor(r.homeTeam)} size={40} />
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.92rem", color: "var(--text)", letterSpacing: 0, lineHeight: 1.15, maxWidth: "100%", overflowWrap: "break-word" }}>{r.homeTeam}</span>
                    {!isNoContest && homeScorers.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                        {homeScorers.map((s, i) => (
                          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.5)", border: "1px solid var(--line)", padding: "3px 8px", borderRadius: 40, fontSize: "0.7rem", color: "#ddd" }}>
                            ⚽ {s.player}{s.goals > 1 ? ` (${s.goals})` : ""}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ flexShrink: 0, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <ScoreDisplay r={r} />
                    {r.aggregate && <span style={{ color: "var(--text)", fontSize: "0.9rem" }}>Agg: {r.aggregate}</span>}
                  </div>

                  <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
                    <TeamBadge teamName={r.awayTeam} iconUrl={iconFor(r.awayTeam)} size={40} />
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.92rem", color: "var(--text)", letterSpacing: 0, lineHeight: 1.15, maxWidth: "100%", overflowWrap: "break-word" }}>{r.awayTeam}</span>
                    {!isNoContest && awayScorers.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                        {awayScorers.map((s, i) => (
                          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.5)", border: "1px solid var(--line)", padding: "3px 8px", borderRadius: 40, fontSize: "0.7rem", color: "#ddd" }}>
                            ⚽ {s.player}{s.goals > 1 ? ` (${s.goals})` : ""}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 24, justifyContent: "center" }}>
                  {r.date && <span style={{ fontSize: "0.95rem", color: "var(--text)", background: "rgba(0,0,0,0.25)", padding: "8px 20px", borderRadius: 40, border: "1px solid var(--card)" }}>📅 {r.date}</span>}
                  {r.md && <span style={{ fontSize: "0.95rem", color: "var(--text)", background: "rgba(0,0,0,0.25)", padding: "8px 20px", borderRadius: 40, border: "1px solid var(--card)" }}>MD {r.md}</span>}
                  {r.stage && <span style={{ fontSize: "0.95rem", color: "var(--text)", background: "var(--line)", padding: "8px 20px", borderRadius: 40, border: "1px solid var(--line)", fontWeight: 700 }}>🏆 {r.stage}</span>}
                  {r.forfeitType === "no_contest" && <span style={{ fontSize: "0.95rem", color: "#ffaaaa", background: "rgba(255,100,100,0.1)", padding: "8px 20px", borderRadius: 40, border: "1px solid rgba(255,100,100,0.25)" }}>No Contest</span>}
                  {r.forfeitType && r.forfeitType !== "none" && r.forfeitType !== "no_contest" && <span style={{ fontSize: "0.95rem", color: "#FFB347", background: "rgba(255,165,0,0.1)", padding: "8px 20px", borderRadius: 40, border: "1px solid rgba(255,165,0,0.25)" }}>Forfeit</span>}
                </div>

                {isAdmin && (
                  <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 20 }}>
                    {onEdit && <button onClick={e => { e.stopPropagation(); onEdit(r); }} style={{ background: "var(--line)", border: "1px solid var(--text)", color: "var(--text)", padding: "10px 24px", borderRadius: 24, cursor: "pointer", fontSize: "0.9rem", fontWeight: 700, fontFamily: "inherit" }}>✏️ Edit</button>}
                    {onDelete && <button onClick={e => { e.stopPropagation(); onDelete(r.key); }} style={{ background: "rgba(220,50,50,0.15)", border: "1px solid rgba(220,50,50,0.3)", color: "#ff6b6b", padding: "10px 24px", borderRadius: 24, cursor: "pointer", fontSize: "0.9rem", fontWeight: 700, fontFamily: "inherit" }}>🗑️ Delete</button>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!fullyLoaded && filtered.length > 0 && (
        <div style={{ textAlign: "center", padding: "24px", color: "var(--text)", fontSize: "0.95rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <div style={{ width: 18, height: 18, border: "2px solid var(--line)", borderTop: "2px solid var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          Loading more results…
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      <Modal active={!!selectedResult} onClose={() => setSelectedResult(null)}>
        {selectedResult && <MatchDetailsModal fixture={selectedResult} onClose={() => setSelectedResult(null)} />}
      </Modal>
    </div>
  );
}
