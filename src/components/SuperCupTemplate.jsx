import { useState, useEffect } from "react";
import { ref, onValue, set, push, remove } from "firebase/database";
import { db } from "../firebase";
import { useAdmin } from "../context/AdminContext";
import { useToast } from "../context/ToastContext";
import Navbar from "./Navbar";
import BackgroundVideo from "./BackgroundVideo";
import LeagueHeadlineSlideshow from "./LeagueHeadlineSlideshow";
import { SeasonBar } from "./LeagueTableHeader";
import { uploadToImgBB } from "../utils/imgUpload";
import { renameSeason, setActiveSeason } from "../utils/seasonActions";
import useSeasonState from "../utils/useSeasonState";

// Live list or value at a database path.
function useValue(path) {
  const [value, setValue] = useState(null);
  useEffect(() => {
    setValue(null);
    return onValue(ref(db, path), s => setValue(s.val()));
  }, [path]);
  return value;
}

function Upload({ label, onUrl }) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  async function change(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try { await onUrl(await uploadToImgBB(file)); }
    catch (err) { showToast("Upload failed: " + err.message, "error"); }
    setBusy(false);
  }

  return (
    <label style={{ display: "inline-block", padding: "8px 14px", border: "1px dashed var(--accent)", borderRadius: 10, cursor: "pointer", fontSize: "0.8rem" }}>
      {busy ? "Uploading..." : label}
      <input type="file" accept="image/*" onChange={change} disabled={busy} style={{ display: "none" }} />
    </label>
  );
}

export default function SuperCupTemplate({ league, name, left, right }) {
  const { isAdmin } = useAdmin();
  const { showToast } = useToast();
  const { season, setSeason, seasons, setSeasons } = useSeasonState(league);
  const base = `career_${league}/seasons/season_${season}`;
  const settings = `career_${league}_settings`;
  const photos = Object.entries(useValue(`${base}/photos`) || {});
  const headlines = Object.entries(useValue(`${settings}/headlines`) || {});
  const circles = useValue(`${settings}/circles`) || {};
  const index = seasons.indexOf(season);

  async function addSeason() {
    const n = prompt("New season number:")?.trim();
    if (!n) return;
    if (seasons.includes(n)) return showToast("That season already exists.", "error");
    const next = [...seasons, n];
    setSeasons(next);
    setSeason(n);
    await set(ref(db, `${settings}/seasons`), next);
  }

  async function deleteSeason() {
    if (seasons.length <= 1) return showToast("Can't delete the only season.", "error");
    if (!confirm(`Delete Season ${season} and its photos?`)) return;
    await remove(ref(db, base));
    const next = seasons.filter(s => s !== season);
    setSeasons(next);
    setSeason(next[0]);
    await set(ref(db, `${settings}/seasons`), next);
  }

  const erase = path => confirm("Remove this image?") && remove(ref(db, path));
  const gallery = (items, path) => items.map(([key, item]) => (
    <div key={key} style={{ position: "relative" }}>
      <img src={item.url || item.imageUrl} alt="" style={{ width: "100%", display: "block" }} />
      {isAdmin && <button onClick={() => erase(`${path}/${key}`)} aria-label="Delete image" style={{ position: "absolute", top: 8, right: 8 }}>✖</button>}
    </div>
  ));

  const circle = (side, label) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "38%", textAlign: "center" }}>
      <div style={{ width: "100%", maxWidth: 160, aspectRatio: "1", borderRadius: "50%", border: "3px solid var(--accent)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700 }}>
        {circles[side] ? <img src={circles[side]} alt={label} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : label}
      </div>
      <strong>WINNER</strong>
      {isAdmin && <Upload label="Change image" onUrl={url => set(ref(db, `${settings}/circles/${side}`), url)} />}
    </div>
  );

  return (
    <div style={{ minHeight: "100dvh", paddingBottom: 100 }}>
      <BackgroundVideo />
      <Navbar />
      {isAdmin ? gallery(headlines, `${settings}/headlines`) : <LeagueHeadlineSlideshow league={league} />}
      <div style={{ maxWidth: 600, margin: "0 auto", padding: 16, textAlign: "center" }}>
        {isAdmin && <Upload label="+ Headline image" onUrl={url => push(ref(db, `${settings}/headlines`), { imageUrl: url, caption: "" })} />}
        <h1 style={{ fontSize: "1.5rem" }}>{name}</h1>
        <SeasonBar
          currentSeason={season}
          seasons={seasons}
          onPrev={() => index > 0 && setSeason(seasons[index - 1])}
          onNext={() => index < seasons.length - 1 && setSeason(seasons[index + 1])}
          onAdd={addSeason}
          onRename={() => renameSeason(league, season, seasons, setSeasons, setSeason)}
          onSetActive={() => setActiveSeason(league, season)}
          onDelete={deleteSeason}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "20px 0" }}>
          {circle("left", left)}<b>VS</b>{circle("right", right)}
        </div>
        {gallery(photos, `${base}/photos`)}
        {isAdmin
          ? <Upload label="+ Season photo" onUrl={url => push(ref(db, `${base}/photos`), { url, uploadedAt: Date.now() })} />
          : !photos.length && <p>No photo uploaded yet for this season.</p>}
      </div>
    </div>
  );
}
