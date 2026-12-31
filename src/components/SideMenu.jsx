import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import ShutDownModal from "../modals/ShutDownModal";
import { useMaintenance } from "../context/MaintenanceContext";
import LeagueGrid from "./LeagueGrid";
import AdminCodeForm from "./AdminCodeForm";

export default function SideMenu({ onClose }) {
  const { manager, logoutManager, isAdmin, adminUnlocked, managerView, setManagerView, logoutAdmin } = useAdmin();
  const [grid, setGrid] = useState(false);
  const [shut, setShut] = useState(false);
  const [busy, setBusy] = useState(false);
  const [askCode, setAskCode] = useState(false);
  const { maintenance, setMaintenance, pageShutdowns, setPageShutdown, clearAllPageShutdowns } = useMaintenance();
  async function run(task) {
    setBusy(true);
    try { await task(); } catch (e) { alert(e.message); }
    setBusy(false);
  }
  const navigate = useNavigate();
  const go = path => { onClose(); navigate(path); };

  if (grid) return <LeagueGrid onClose={onClose} />;
  if (shut) return (
    <ShutDownModal
      active
      maintenance={maintenance}
      busy={busy}
      pageShutdowns={pageShutdowns}
      onToggleFull={() => run(() => setMaintenance(!maintenance))}
      onTogglePage={(key, down) => run(() => setPageShutdown(key, down))}
      onClearPages={() => run(clearAllPageShutdowns)}
      onClose={() => setShut(false)}
    />
  );

  const name = isAdmin ? "Admin" : manager?.username;

  return (
    <div className="overlay">
      <div className="stack">
        <button className="icon-btn" style={{ alignSelf: "flex-end" }} onClick={onClose} aria-label="Close menu">×</button>
        <button className="row account" onClick={() => go(isAdmin ? "/admin-profile" : manager ? "/manager-profile" : "/create-account")}>
          {manager?.profilePhoto && !isAdmin ? <img className="avatar" src={manager.profilePhoto} alt="" /> : <span className="avatar">{name?.[0]}</span>}
          <span>
            {name || "Sign In / Register"}
            <br />
            <small>{isAdmin ? "Administrator" : manager ? "Manager" : "Create your manager account"}</small>
          </span>
        </button>
        {isAdmin && <button className="row" onClick={() => setShut(true)}>Shut Down</button>}
        {adminUnlocked && <button className="row" onClick={() => { const toManager = !managerView; setManagerView(toManager); if (!(toManager && !manager)) onClose(); }}>{managerView ? "View as Admin" : "View as Manager"}</button>}
        <button className="row" onClick={() => setGrid(true)}>View League</button>
        <button className="row" onClick={() => go(isAdmin ? "/admin-calendar" : "/calendar")}>Calendar</button>
        <button className="row" onClick={() => go("/manager-rankings")}>Rankings</button>
        <button className="row" onClick={() => go("/eawards")}>eAwards</button>
        <button className="row" onClick={() => go("/rules-tutorials")}>Rules &amp; Tutorials</button>
        {manager && <button className="row" onClick={() => { logoutManager(); onClose(); }}>Sign Out</button>}
        {adminUnlocked
          ? <button className="row" onClick={() => { logoutAdmin(); onClose(); }}>Exit Admin Mode</button>
          : <button className="row" onClick={() => setAskCode(v => !v)}>Admin Mode</button>}
        {askCode && !adminUnlocked && <AdminCodeForm onDone={onClose} />}
      </div>
    </div>
  );
}
