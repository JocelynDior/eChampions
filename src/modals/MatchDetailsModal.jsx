import { useState, useEffect, useRef } from "react";
import { db, PATHS } from "../firebase";
import { ref, onValue } from "firebase/database";
import { useAdmin } from "../context/AdminContext";

function TeamCircle({ name, iconUrl, size = 180 }) {
  if (iconUrl) {
    return (
      <img
        src={iconUrl}
        alt={name}
        style={{ width: size, height: size, objectFit: "contain", filter: "drop-shadow(0 4px 16px var(--line))" }}
      />
    );
  }
  const initials = (name || "?").split(" ").map(w => w[0]).join("").slice(0, 3).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "linear-gradient(135deg, var(--line), var(--line))",
      border: "2px solid var(--line)",
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 4px 20px var(--line)",
    }}>
      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: size * 0.28 + "px", color: "var(--accent)", letterSpacing: 2 }}>
        {initials}
      </span>
    </div>
  );
}

function StadiumSlideshow({ images }) {
  const [idx, setIdx] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (images.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIdx(prev => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(timerRef.current);
  }, [images.length]);

  if (!images.length) {
    return (
      <div style={{ width: "100%", height: 320, background: "var(--card)", borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--card)" }}>
        <span style={{ color: "var(--text)", fontSize: "0.77rem" }}>No stadium photos</span>
      </div>
    );
  }

  return (
    <div style={{ position: "relative", width: "100%", height: 360, borderRadius: 24, overflow: "hidden" }}>
      <img
        src={images[idx]}
        alt="Stadium"
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "opacity 0.5s" }}
      />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.6) 100%)" }} />
      {images.length > 1 && (
        <div style={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 8 }}>
          {images.map((_, i) => (
            <div key={i} onClick={() => setIdx(i)} style={{ width: i === idx ? 32 : 12, height: 12, borderRadius: 6, background: i === idx ? "var(--accent)" : "var(--text)", cursor: "pointer", transition: "all 0.3s" }} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MatchDetailsModal({ fixture, onClose }) {
  const { teamIconsCache } = useAdmin();
  const [localIcons, setLocalIcons] = useState({});
  const [stadiumData, setStadiumData] = useState(null);
  const [homeManager, setHomeManager] = useState(null);
  const [awayManager, setAwayManager] = useState(null);
  const [loading, setLoading] = useState(true);

  const homeTeam = fixture?.homeTeam || fixture?.home || "";
  const awayTeam = fixture?.awayTeam || fixture?.away || "";
  const isResult = fixture?.homeScore !== undefined;

  useEffect(() => {
    const unsub = onValue(ref(db, PATHS.teamIcons), snap => {
      const d = snap.val() || {};
      const map = {};
      for (const [k, v] of Object.entries(d)) {
        map[k] = v?.imageUrl || v;
      }
      setLocalIcons(map);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!homeTeam) return;
    const unsub = onValue(ref(db, `career_team_management/${homeTeam}/stadium`), snap => {
      setStadiumData(snap.val() || null);
    });
    return () => unsub();
  }, [homeTeam]);

  useEffect(() => {
    if (!homeTeam && !awayTeam) return;
    const unsub = onValue(ref(db, PATHS.accounts), snap => {
      const accounts = snap.val() || {};
      let hm = null, am = null;
      for (const acc of Object.values(accounts)) {
        if (acc.team === homeTeam && acc.role === "manager") hm = acc.username || acc.email;
        if (acc.team === awayTeam && acc.role === "manager") am = acc.username || acc.email;
      }
      setHomeManager(hm);
      setAwayManager(am);
      setLoading(false);
    });
    return () => unsub();
  }, [homeTeam, awayTeam]);

  const combined = { ...localIcons, ...teamIconsCache };
  const homeIcon = combined[homeTeam];
  const awayIcon = combined[awayTeam];
  const stadiumImages = stadiumData?.images || [];
  const stadiumName = stadiumData?.stadiumName || "";

  const isNoContest = fixture?.forfeitType === "no_contest";
  const isForfeit = fixture?.forfeitType && fixture.forfeitType !== "none" && !isNoContest;

  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      {/* Header close */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 24 }}>
        <button onClick={onClose} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "50%", width: 64, height: 64, color: "var(--text)", cursor: "pointer", fontSize: "0.99rem", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
      </div>

      {/* Teams row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 36 }}>
        {/* Home */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <TeamCircle name={homeTeam} iconUrl={homeIcon} size={160} />
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.32rem", color: "var(--text)", letterSpacing: 1, textAlign: "center", lineHeight: 1.1 }}>{homeTeam}</span>
        </div>

        {/* Score or VS */}
        <div style={{ flexShrink: 0, textAlign: "center" }}>
          {isResult ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              {isNoContest ? (
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "4rem", color: "#ffaaaa", letterSpacing: 4, background: "rgba(0,0,0,0.4)", padding: "16px 36px", borderRadius: 60, border: "1px solid rgba(255,170,170,0.4)" }}>F — F</div>
              ) : (
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "5rem", color: "var(--text)", letterSpacing: 4, background: "rgba(0,0,0,0.3)", padding: "20px 44px", borderRadius: 60, border: "1px solid var(--text)" }}>
                  {fixture.homeScore} — {fixture.awayScore}
                </div>
              )}
              {isForfeit && <span style={{ color: "#FFB347", fontSize: "0.77rem", fontWeight: 700 }}>FORFEIT</span>}
              {fixture.md && <span style={{ color: "var(--text)", fontSize: "0.77rem" }}>MD {fixture.md}</span>}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.98rem", color: "var(--text)", letterSpacing: 6 }}>VS</span>
              {fixture.date && <span style={{ color: "var(--text)", fontSize: "0.77rem" }}>📅 {fixture.date}</span>}
              {fixture.md && <span style={{ color: "var(--text)", fontSize: "0.77rem" }}>MD {fixture.md}</span>}
            </div>
          )}
        </div>

        {/* Away */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <TeamCircle name={awayTeam} iconUrl={awayIcon} size={160} />
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1.32rem", color: "var(--text)", letterSpacing: 1, textAlign: "center", lineHeight: 1.1 }}>{awayTeam}</span>
        </div>
      </div>

      {/* Venue */}
      {stadiumName && (
        <div style={{ color: "var(--text)", fontSize: "0.77rem", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", textAlign: "center", marginBottom: 16 }}>
          🏟 Venue: <span style={{ color: "var(--accent)" }}>{stadiumName}</span>
        </div>
      )}

      {/* Stadium slideshow */}
      <div style={{ marginBottom: 36 }}>
        <StadiumSlideshow images={stadiumImages} />
      </div>

      {/* Managers */}
      <div style={{ display: "flex", alignItems: "stretch", gap: 0, marginBottom: 28 }}>
        {/* Home manager */}
        <div style={{ flex: 1, padding: "24px 28px", background: "var(--card)", borderRadius: "24px 0 0 24px", border: "1px solid var(--card)", borderRight: "none", textAlign: "center" }}>
          <div style={{ color: "var(--text)", fontSize: "1.2rem", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Manager</div>
          <div style={{ color: "var(--text)", fontWeight: 800, fontSize: "0.94rem" }}>
            {homeManager ? `@${homeManager}` : <span style={{ color: "var(--text)", fontWeight: 400, fontSize: "0.83rem" }}>Unassigned</span>}
          </div>
        </div>

        {/* Vertical divider */}
        <div style={{ width: 2, background: "var(--line)", flexShrink: 0 }} />

        {/* Away manager */}
        <div style={{ flex: 1, padding: "24px 28px", background: "var(--card)", borderRadius: "0 24px 24px 0", border: "1px solid var(--card)", borderLeft: "none", textAlign: "center" }}>
          <div style={{ color: "var(--text)", fontSize: "1.2rem", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Manager</div>
          <div style={{ color: "var(--text)", fontWeight: 800, fontSize: "0.94rem" }}>
            {awayManager ? `@${awayManager}` : <span style={{ color: "var(--text)", fontWeight: 400, fontSize: "0.83rem" }}>Unassigned</span>}
          </div>
        </div>
      </div>

      {/* Scorers (results only) */}
      {isResult && !isNoContest && (
        <>
          {(fixture.goalScorers?.home?.length > 0 || fixture.goalScorers?.away?.length > 0) && (
            <div style={{ background: "var(--card)", border: "1px solid var(--card)", borderRadius: 24, padding: "24px 28px" }}>
              <div style={{ color: "var(--text)", fontSize: "1.2rem", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16, textAlign: "center" }}>⚽ Goal Scorers</div>
              <div style={{ display: "flex", gap: 32 }}>
                <div style={{ flex: 1 }}>
                  {(fixture.goalScorers?.home || []).map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                      {s.imageUrl && <img src={s.imageUrl} alt="" style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover" }} />}
                      <span style={{ color: "var(--text)", fontSize: "0.83rem" }}>⚽ {s.player}{s.goals > 1 ? ` (${s.goals})` : ""}</span>
                    </div>
                  ))}
                </div>
                <div style={{ width: 2, background: "var(--line)" }} />
                <div style={{ flex: 1 }}>
                  {(fixture.goalScorers?.away || []).map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, justifyContent: "flex-end" }}>
                      <span style={{ color: "var(--text)", fontSize: "0.83rem" }}>⚽ {s.player}{s.goals > 1 ? ` (${s.goals})` : ""}</span>
                      {s.imageUrl && <img src={s.imageUrl} alt="" style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover" }} />}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {loading && (
        <div style={{ textAlign: "center", color: "var(--text)", fontSize: "0.72rem", marginTop: 20 }}>Loading details...</div>
      )}
    </div>
  );
}
