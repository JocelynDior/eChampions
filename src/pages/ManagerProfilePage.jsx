import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAdmin } from "../context/AdminContext";
import { useToast } from "../context/ToastContext";
import { uploadToImgBB } from "../utils/imgUpload";
import { getManagerRank } from "../utils/managerRankings";

const date = t => (t ? new Date(t).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");
const card = { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: 14, marginBottom: 10 };

export default function ManagerProfilePage() {
  const { manager, updateManagerField } = useAdmin();
  const { showToast } = useToast();
  const [rank, setRank] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (manager?.uid) getManagerRank(manager.uid).then(setRank).catch(console.error);
  }, [manager?.uid]);

  async function changePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try { await updateManagerField(manager.uid, { profilePhoto: await uploadToImgBB(file) }); }
    catch (err) { showToast("Upload failed: " + err.message, "error"); }
    setBusy(false);
  }

  const history = Object.values(manager?.teamHistory || {}).sort((a, b) => b.removedAt - a.removedAt);
  const position = typeof rank === "number" ? rank : rank?.rank;

  return (
    <div className="has-bottom">
      <Navbar />
      <div style={{ maxWidth: 520, margin: "0 auto", padding: 16, textAlign: "center" }}>
        {!manager ? <Link to="/create-account" style={{ color: "var(--text)" }}>Sign In / Register</Link> : (
          <>
            <label style={{ cursor: "pointer" }}>
              {manager.profilePhoto
                ? <img src={manager.profilePhoto} alt="Profile" style={{ width: 110, height: 110, borderRadius: "50%", objectFit: "cover" }} />
                : <span className="avatar" style={{ width: 110, height: 110, margin: "0 auto", fontSize: "2rem" }}>{manager.username?.[0]}</span>}
              <div><small>{busy ? "Uploading..." : "Change photo"}</small></div>
              <input type="file" accept="image/*" onChange={changePhoto} style={{ display: "none" }} />
            </label>
            <h2>{manager.username}</h2>
            <div style={card}>Team: <b>{manager.team || "No team"}</b></div>
            {position ? <div style={card}>Ranking: <b>#{position}</b></div> : null}
            <h3>Team history</h3>
            {history.length ? history.map(h => (
              <div key={h.removedAt} style={card}><b>{h.team}</b><br /><small>{date(h.assignedAt)} to {date(h.removedAt)}</small></div>
            )) : <p>No previous teams</p>}
          </>
        )}
      </div>
    </div>
  );
}
