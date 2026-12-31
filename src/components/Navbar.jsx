import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import SideMenu from "./SideMenu";

const LEAGUE_PAGES = /-conference$|^\/world-cup$|^\/champions-league$|^\/finalissima$|^\/uefa-super-cup$/;
const LEAGUE_TOOLS = ["Results History", "Pending Results", "Add Team", "Edit Team Icon", "Add Player Icon", "League Settings"];
const HOME_TOOLS = ["Add Headline", "Add Countdown", "Background Video"];

export default function Navbar() {
  const { isAdmin } = useAdmin();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [tools, setTools] = useState(false);
  const list = pathname === "/" ? HOME_TOOLS : LEAGUE_PAGES.test(pathname) ? LEAGUE_TOOLS : null;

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
            {list.map(t => <button key={t} className="row" disabled>{t} (coming soon)</button>)}
          </div>
        </div>
      )}
    </>
  );
}
