import { useState } from "react";
import { ref, set } from "firebase/database";
import { db, PATHS } from "../firebase";
import { useAdmin } from "../context/AdminContext";
import { uploadToImgBB } from "../utils/imgUpload";

export default function TeamIconModal({ onClose }) {
  const { teamIconsCache, updateTeamIcon } = useAdmin();
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  async function save(e) {
    e.preventDefault();
    const team = name.trim();
    if (!team || !file) return setStatus("Enter a team name and choose an image.");
    if (/[.#$\[\]\/]/.test(team)) return setStatus("Team names can't contain . # $ [ ] or /");
    setStatus("Uploading…");
    try {
      const url = await uploadToImgBB(file);
      await set(ref(db, `${PATHS.teamIcons}/${team}`), url);
      updateTeamIcon(team, url);
      setStatus(`Saved icon for ${team}`);
      setFile(null);
      e.target.reset();
      setName("");
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <form onSubmit={save} className="stack">
      <h3>Add Team Icon</h3>
      <input className="row" list="team-names" placeholder="Team name" value={name} onChange={e => setName(e.target.value)} />
      <datalist id="team-names">{Object.keys(teamIconsCache).map(t => <option key={t} value={t} />)}</datalist>
      <input className="row" type="file" accept="image/*" onChange={e => setFile(e.target.files[0] || null)} />
      {status && <div role="status" style={{ textAlign: "center" }}>{status}</div>}
      <button type="submit" className="row primary">Upload</button>
      <button type="button" className="row" onClick={onClose}>Close</button>
    </form>
  );
}
