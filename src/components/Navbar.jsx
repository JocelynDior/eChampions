import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import Modal from "./Modal";
import ResultsHistoryModal from "../modals/ResultsHistoryModal";
import PendingFixturesModal from "../modals/PendingFixturesModal";
import AddTeamModal from "../modals/AddTeamModal";
import LeagueAdminSettingsModal from "../modals/LeagueAdminSettingsModal";
import UefaLeagueAdminSettingsModal from "../modals/UefaLeagueAdminSettingsModal";
import SideMenu from "./SideMenu";

const LEAGUE_PAGES = /-conference$|^\/world-cup$|^\/champions-league$|^\/finalissima$|^\/uefa-super-cup$/;
const LEAGUE_TOOLS = ["Results History", "Pending Results", "Add Team", "Edit Team Icon", "Add Player Icon", "League Settings"];

export default function Navbar({ leagueMenuProps } = {}) {
  const [open, setOpen] = useState(null);
  const { isAdmin } = useAdmin();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [tools, setTools] = useState(false);
  const list = LEAGUE_PAGES.test(pathname) ? LEAGUE_TOOLS : null;
  const actions = leagueMenuProps ? {
    "Results History": () => setOpen("Results History"),
    "Pending Results": () => setOpen("Pending Results"),
    "Add Team": () => setOpen("Add Team"),
    "League Settings": () => setOpen("League Settings"),
    "Edit Team Icon": leagueMenuProps.onEditTeamIcon,
    "Add Player Icon": leagueMenuProps.onAddPlayerIcon,
  } : {};

  return (
    <>
      <nav className="nav">
        <Link to="/">eChampions</Link>
        {isAdmin && list && <button className="icon-btn" onClick={() => setTools(true)} aria-label="Admin tools">+</button>}
        <button className="icon-btn" onClick={() => setMenu(true)} aria-label="Menu">☰</button>
      </nav>
      {menu && <SideMenu onClose={() => setMenu(false)} />}
      {tools && list && (
        <div className="overlay dim" onClick={() => setTools(false)}>
          <div className="stack">
            {list.map(t => <button key={t} className="row" disabled={!actions[t]} onClick={() => actions[t]?.()}>{t}{actions[t] ? "" : " (coming soon)"}</button>)}
          </div>
        </div>
      )}
      <Modal active={open === "Results History"} onClose={() => setOpen(null)}>
        <ResultsHistoryModal {...leagueMenuProps} onClose={() => setOpen(null)} />
      </Modal>
      <Modal active={open === "Pending Results"} onClose={() => setOpen(null)}>
        <PendingFixturesModal {...leagueMenuProps} onClose={() => setOpen(null)} />
      </Modal>
      <Modal active={open === "Add Team"} onClose={() => setOpen(null)}>
        <AddTeamModal {...leagueMenuProps} onClose={() => setOpen(null)} />
      </Modal>
      <Modal active={open === "League Settings"} onClose={() => setOpen(null)}>
        {["worldcup", "champions"].includes(leagueMenuProps?.league)
          ? <UefaLeagueAdminSettingsModal {...leagueMenuProps} onClose={() => setOpen(null)} />
          : <LeagueAdminSettingsModal {...leagueMenuProps} onClose={() => setOpen(null)} />}
      </Modal>
    </>
  );
}
