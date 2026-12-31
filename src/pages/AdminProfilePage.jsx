import { useEffect, useState } from "react";
import { ref, onValue, update, remove } from "firebase/database";
import Navbar from "../components/Navbar";
import { useAdmin } from "../context/AdminContext";
import { db, PATHS } from "../firebase";
import { teamMoveUpdates } from "../utils/teamHistory";

const card = { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: 14, marginBottom: 10 };

function ManagerRow({ uid, account }) {
  const [team, setTeam] = useState(account.team || "");

  async function save() {
    const changes = teamMoveUpdates(uid, account, team.trim());
    if (Object.keys(changes).length) await update(ref(db), changes);
  }

  // Removes the profile only; delete the login itself in the Firebase console.
  async function erase() {
    if (confirm(`Delete ${account.username}'s profile?`)) await remove(ref(db, `${PATHS.accounts}/${uid}`));
  }

  return (
    <div style={card}>
      <b>{account.username}</b><br /><small>{account.email}</small>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input value={team} onChange={e => setTeam(e.target.value)} placeholder="Team (empty = none)" style={{ flex: 1, minWidth: 0, padding: 8 }} />
        <button onClick={save}>Save</button>
        <button onClick={erase}>Delete</button>
      </div>
    </div>
  );
}

export default function AdminProfilePage() {
  const { isAdmin } = useAdmin();
  const [accounts, setAccounts] = useState({});

  useEffect(() => onValue(ref(db, PATHS.accounts), s => setAccounts(s.val() || {})), []);

  const managers = Object.entries(accounts).filter(([, a]) => a.role === "manager");

  return (
    <div className="has-bottom">
      <Navbar />
      <div style={{ maxWidth: 520, margin: "0 auto", padding: 16 }}>
        {!isAdmin ? <p>Admin only.</p> : (
          <>
            <h2>Managers ({managers.length})</h2>
            {managers.map(([uid, account]) => <ManagerRow key={uid} uid={uid} account={account} />)}
          </>
        )}
      </div>
    </div>
  );
}
