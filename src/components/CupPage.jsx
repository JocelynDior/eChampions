import { useState, useEffect } from "react";
import { db, PATHS } from "../firebase";
import { ref, remove, set, push, get } from "firebase/database";
import { useAdmin } from "../context/AdminContext";

import Navbar from "../components/Navbar";
import BackgroundVideo from "../components/BackgroundVideo";
import TabBar from "../components/TabBar";
import FixturesList from "../components/FixturesList";
import UefaResultsList from "../components/UefaResultsList";
import UefaStageBanner from "../components/UefaStageBanner";
import TopScorers from "../components/TopScorers";
import TopAssistants from "../components/TopAssistants";
import Modal from "../components/Modal";
import AddTeamModal from "../modals/AddTeamModal";
import UefaAddResultModal from "../modals/UefaAddResultModal";
import StatPlayerModal from "../modals/StatPlayerModal";
import LeagueRulesModal from "../modals/LeagueRulesModal";
import UefaLeagueAdminSettingsModal from "../modals/UefaLeagueAdminSettingsModal";
import UefaSubmitResultModal from "../modals/UefaSubmitResultModal";
import PendingFixturesModal from "../modals/PendingFixturesModal";
import LoadingSpinner from "../components/LoadingSpinner";
import LeagueHeadlineSlideshow from "../components/LeagueHeadlineSlideshow";
import LeagueTableHeader, { SeasonBar } from "../components/LeagueTableHeader";
import MatchdayCountdowns from "../components/MatchdayCountdowns";
import { applyResultToTable } from "../utils/tableLogic";
import { renameSeason, setActiveSeason, deleteSeason } from "../utils/seasonActions";
import useSeasonState from "../utils/useSeasonState";
import useCupTeams from "../hooks/useCupTeams";
import { onCached } from "../utils/cache";


function getSASTNow() { return new Date(Date.now() + 2 * 60 * 60 * 1000); }
function getSASTDateStr(offsetDays = 0) {
  const d = new Date(Date.now() + 2 * 3600000);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

async function updateTopStat(league, season, pathKey, playerName, count, imageUrl, team) {
  const listRef = ref(db, `career_${league}/seasons/season_${season}/${pathKey}`);
  const snap = await get(listRef);
  const existing = snap.val() || {};
  let foundKey = null, foundEntry = null;
  for (const [k, v] of Object.entries(existing)) {
    if ((v.name || "").toLowerCase() === playerName.toLowerCase()) { foundKey = k; foundEntry = v; break; }
  }
  if (foundKey) {
    await set(ref(db, `career_${league}/seasons/season_${season}/${pathKey}/${foundKey}`), {
      ...foundEntry, count: (foundEntry.count || 0) + count,
      imageUrl: imageUrl || foundEntry.imageUrl || "", team: team || foundEntry.team || "",
    });
  } else {
    await push(ref(db, `career_${league}/seasons/season_${season}/${pathKey}`), {
      name: playerName, count, imageUrl: imageUrl || "", team: team || "",
    });
  }
}

// ── Stage resolver — cup competitions show the day's stage instead of a matchday number ──
function useStageForDate(dateStr, TOURNAMENT_NAME_KEY) {
  const [stage, setStage] = useState(null);
  useEffect(() => {
    const unsub = onCached(ref(db, "career_calendarEvents"), snap => {
      const data = snap.val() || {};
      const dayData = data[dateStr];
      let found = null;
      if (dayData?.tournaments) {
        for (const tourn of Object.values(dayData.tournaments)) {
          if ((tourn?.name || "").toLowerCase().includes(TOURNAMENT_NAME_KEY)) {
            for (const fix of Object.values(tourn?.fixtures || {})) {
              if (fix?.stage) { found = fix.stage; break; }
            }
          }
          if (found) break;
        }
      }
      setStage(found);
    });
    return () => unsub();
  }, [dateStr]);
  return stage;
}

export default function CupPage({ leagueKey: LEAGUE, name: LEAGUE_NAME }) {
  const TOURNAMENT_NAME_KEY = LEAGUE_NAME.toLowerCase();
  const { isAdmin } = useAdmin();
  const { season, setSeason, seasons, setSeasons, activeSeason, seasonReady } = useSeasonState(LEAGUE);

  const [tab, setTab] = useState("fixtures");
  const [teams, setTeams] = useState([]);
  const [results, setResults] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabMode, setTabMode] = useState("table");

  const [editTeam, setEditTeam] = useState(undefined);
  const [editResult, setEditResult] = useState(undefined);
  const [editStat, setEditStat] = useState(undefined);
  const [statType, setStatType] = useState("scorer");
  const [adminOpen, setAdminOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(false);

  // Opponents: the cup's own teams + the 5-league pool, for admins and managers
  const cupTeams = useCupTeams(LEAGUE, teams);

  const todayStr = getSASTDateStr(0);
  const yesterdayStr = getSASTDateStr(-1);
  const todayMd = useStageForDate(todayStr, TOURNAMENT_NAME_KEY);
  const yesterdayMd = useStageForDate(yesterdayStr, TOURNAMENT_NAME_KEY);

  useEffect(() => {
    const unsub = onCached(ref(db, `career_${LEAGUE}_settings`), snap => {
      const d = snap.val() || {};
      setTabMode(d.tabMode || "table");
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!seasonReady) return;
    setLoading(true);
    const unsubs = [
      onCached(ref(db, PATHS.table(LEAGUE, season)), snap => {
        setTeams(snap.val() ? Object.entries(snap.val()).map(([k, v]) => ({ key: k, ...v })) : []);
        setLoading(false);
      }),
      onCached(ref(db, PATHS.results(LEAGUE, season)), snap =>
        setResults(snap.val() ? Object.entries(snap.val()).map(([k, v]) => ({ key: k, ...v })) : [])),
      onCached(ref(db, PATHS.pendingResults(LEAGUE, season)), snap =>
        setPending(snap.val() ? Object.entries(snap.val()).map(([k, v]) => ({ key: k, ...v })) : [])),
    ];
    return () => unsubs.forEach(u => u());
  }, [season, seasonReady]);

  function handleTabChange(t) {
    setTab(t);
  }

  async function handleAddSeason() {
    const n = prompt("New season number:"); if (!n) return;
    const updated = [...seasons, n];
    setSeasons(updated); setSeason(n);
    await set(ref(db, `career_${LEAGUE}_settings/seasons`), updated);
  }

  async function handleDeleteResult(key) {
    if (!confirm("Delete this result? Table stats will NOT be reversed.")) return;
    try { await remove(ref(db, `${PATHS.results(LEAGUE, season)}/${key}`)); }
    catch (e) { alert("Error: " + e.message); }
  }

  async function handleApprovePending(r) {
    if (!confirm(`Approve: ${r.homeTeam} ${r.homeScore} - ${r.awayScore} ${r.awayTeam}?`)) return;
    try {
      await push(ref(db, PATHS.results(LEAGUE, season)), { ...r, status: "approved", approvedAt: Date.now() });
      await applyResultToTable(LEAGUE, season, r.homeTeam, r.awayTeam, r.homeScore, r.awayScore, r.forfeitType || "none");
      for (const s of (r.goalScorers?.home || [])) await updateTopStat(LEAGUE, season, "top_scorers", s.player, s.goals || 1, s.imageUrl || "", r.homeTeam);
      for (const s of (r.goalScorers?.away || [])) await updateTopStat(LEAGUE, season, "top_scorers", s.player, s.goals || 1, s.imageUrl || "", r.awayTeam);
      for (const a of (r.assists?.home || [])) await updateTopStat(LEAGUE, season, "top_assistants", a.player, a.assists || 1, a.imageUrl || "", r.homeTeam);
      for (const a of (r.assists?.away || [])) await updateTopStat(LEAGUE, season, "top_assistants", a.player, a.assists || 1, a.imageUrl || "", r.awayTeam);
      await remove(ref(db, `${PATHS.pendingResults(LEAGUE, season)}/${r.key}`));
    } catch (e) { alert("Error approving: " + e.message); }
  }

  async function handleNoContest(r) {
    if (!confirm(`No Contest: ${r.homeTeam} vs ${r.awayTeam}?`)) return;
    try {
      await push(ref(db, PATHS.results(LEAGUE, season)), { homeTeam: r.homeTeam, awayTeam: r.awayTeam, homeScore: 0, awayScore: 0, forfeitType: "no_contest", matchType: "forfeit", md: r.md, date: r.date, matchImageUrl: r.matchImageUrl || "", goalScorers: { home: [], away: [] }, assists: { home: [], away: [] }, submittedBy: r.submittedBy, submittedAt: r.submittedAt, status: "approved", approvedAt: Date.now() });
      await applyResultToTable(LEAGUE, season, r.homeTeam, r.awayTeam, 0, 0, "no_contest");
      await remove(ref(db, `${PATHS.pendingResults(LEAGUE, season)}/${r.key}`));
    } catch (e) { alert("Error: " + e.message); }
  }

  async function handleRejectPending(r) {
    if (!confirm("Reject and delete?")) return;
    try { await remove(ref(db, `${PATHS.pendingResults(LEAGUE, season)}/${r.key}`)); }
    catch (e) { alert("Error: " + e.message); }
  }

  const TABS = [
    { id: "fixtures", label: "FIXTURES" },
    { id: "results", label: "RESULTS" },
    { id: "scorers", label: "SCORERS" },
    { id: "assists", label: "ASSISTS" },
  ];

  return (
    <div style={{ minHeight: "100dvh", background: "transparent", fontFamily: "'Inter', sans-serif" }}>
      <BackgroundVideo />
      <Navbar leagueMenuProps={{ league: LEAGUE, season, teams, onEditTeamIcon: () => setEditTeam(null), onAddPlayerIcon: () => { setStatType("scorer"); setEditStat(null); } }} />
      <LeagueHeadlineSlideshow league={LEAGUE} />

      <div style={{ padding: "20px 20px 0" }}>
        <LeagueTableHeader
          title={LEAGUE_NAME}
          onMenuOpen={isAdmin ? () => setAdminOpen(true) : undefined}
        />

        {/* Admin pending button */}
        {isAdmin && (
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
            <button
              onClick={() => setPendingOpen(true)}
              style={{
                background: pending.length > 0 ? "var(--line)" : "var(--card)",
                border: `1px solid ${pending.length > 0 ? "var(--line)" : "var(--line)"}`,
                color: pending.length > 0 ? "var(--accent)" : "var(--text)",
                padding: "9px 20px", borderRadius: 30, cursor: "pointer",
                fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", letterSpacing: 1,
                display: "flex", alignItems: "center", gap: 8,
              }}
            >
              ⏳ PENDING RESULTS
              {pending.length > 0 && (
                <span style={{ background: "var(--accent)", color: "var(--on-accent)", borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, fontFamily: "inherit" }}>
                  {pending.length}
                </span>
              )}
            </button>
          </div>
        )}

        <SeasonBar
          currentSeason={season}
          seasons={seasons}
          onPrev={() => { const i = seasons.indexOf(season); if (i > 0) setSeason(seasons[i - 1]); }}
          onNext={() => { const i = seasons.indexOf(season); if (i < seasons.length - 1) setSeason(seasons[i + 1]); }}
          onAdd={handleAddSeason}
          onRename={() => renameSeason(LEAGUE, season, seasons, setSeasons, setSeason, TOURNAMENT_NAME_KEY)}
          onSetActive={() => setActiveSeason(LEAGUE, season)}
          onDelete={() => deleteSeason(LEAGUE, TOURNAMENT_NAME_KEY, season, seasons, setSeasons, setSeason)}
        />

        <TabBar tabs={TABS} activeTab={tab} onTabChange={handleTabChange} />
        <MatchdayCountdowns />
      </div>

      <div style={{ padding: "0 12px 100px" }}>
        {loading ? <LoadingSpinner /> : (
          <>
            {tab === "fixtures" && <FixturesList tournamentName={LEAGUE_NAME} banner={<UefaStageBanner league={LEAGUE} />} />}
            {tab === "results" && (
              <>
                {(isAdmin || season === activeSeason) && (
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                  <button
                    onClick={() => isAdmin ? setEditResult(null) : setSubmitOpen(true)}
                    style={{ background: "var(--accent)", border: "none", color: "var(--on-accent)", padding: "14px 32px", borderRadius: 30, fontFamily: "'Bebas Neue', sans-serif", fontSize: "0.77rem", letterSpacing: 2, cursor: "pointer", boxShadow: "0 4px 20px var(--line)" }}
                  >
                    + ADD RESULT
                  </button>
                </div>
                )}
                <UefaResultsList league={LEAGUE} season={season}
                  onEdit={isAdmin ? r => setEditResult(r) : undefined}
                  onDelete={isAdmin ? handleDeleteResult : undefined}
                />
              </>
            )}
            {tab === "scorers" && (
              <TopScorers league={LEAGUE} season={season}
                onAdd={() => { setStatType("scorer"); setEditStat(null); }}
                onEdit={p => { setStatType("scorer"); setEditStat(p); }}
                onDelete={async k => await remove(ref(db, `${PATHS.topScorers(LEAGUE, season)}/${k}`))}
              />
            )}
            {tab === "assists" && (
              <TopAssistants league={LEAGUE} season={season}
                onAdd={() => { setStatType("assistant"); setEditStat(null); }}
                onEdit={p => { setStatType("assistant"); setEditStat(p); }}
                onDelete={async k => await remove(ref(db, `${PATHS.topAssistants(LEAGUE, season)}/${k}`))}
              />
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <Modal active={editTeam !== undefined} onClose={() => setEditTeam(undefined)}>
        <AddTeamModal league={LEAGUE} season={season} team={editTeam || null} onClose={() => setEditTeam(undefined)} />
      </Modal>
      <Modal active={editResult !== undefined} onClose={() => setEditResult(undefined)}>
        <UefaAddResultModal league={LEAGUE} season={season} teams={cupTeams} result={editResult} onClose={() => setEditResult(undefined)} />
      </Modal>
      <Modal active={editStat !== undefined} onClose={() => setEditStat(undefined)}>
        <StatPlayerModal league={LEAGUE} season={season} type={statType} teams={teams} player={editStat} onClose={() => setEditStat(undefined)} />
      </Modal>
      <Modal active={adminOpen} onClose={() => setAdminOpen(false)}>
        <UefaLeagueAdminSettingsModal league={LEAGUE} season={season} teams={teams} onClose={() => setAdminOpen(false)} />
      </Modal>
      <Modal active={rulesOpen} onClose={() => setRulesOpen(false)}>
        <LeagueRulesModal league={LEAGUE} leagueName={LEAGUE_NAME} onClose={() => setRulesOpen(false)} />
      </Modal>
      <Modal active={submitOpen} onClose={() => setSubmitOpen(false)}>
        <UefaSubmitResultModal league={LEAGUE} season={season} teams={cupTeams} onClose={() => setSubmitOpen(false)} prevMatchday={yesterdayMd} currMatchday={todayMd} />
      </Modal>
      <Modal active={pendingOpen} onClose={() => setPendingOpen(false)}>
        <PendingFixturesModal league={LEAGUE} season={season} onClose={() => setPendingOpen(false)} />
      </Modal>
    </div>
  );
}
