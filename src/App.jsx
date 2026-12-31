import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { AdminProvider, useAdmin } from "./context/AdminContext";
import { MaintenanceProvider, useMaintenance } from "./context/MaintenanceContext";
import { MusicProvider } from "./context/MusicContext";
import { ToastProvider } from "./context/ToastContext";
import ErrorBoundary from "./components/ErrorBoundary";
import BackgroundMusic from "./components/BackgroundMusic";
import SoundEffects from "./components/SoundEffects";
import AutoRefresher from "./components/AutoRefresher";
import ManagerViewBadge from "./components/ManagerViewBadge";
import MaintenanceScreen from "./components/MaintenanceScreen";
import CreateAccountPage from "./pages/CreateAccountPage";

// Temporary page until each route gets its real one in later phases.
function Placeholder({ title }) {
  const { manager, logoutManager, adminUnlocked, logoutAdmin } = useAdmin();
  return (
    <div style={{ minHeight: "100dvh" }}>
      <header style={{ background: "var(--accent)", color: "var(--on-accent)", padding: 16, fontWeight: 800, fontSize: "1.3rem" }}>eChampions</header>
      <main style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <h2>{title}</h2>
        {manager ? (
          <>
            <div>Signed in as {manager.username}</div>
            <button onClick={logoutManager}>Sign Out</button>
          </>
        ) : <Link to="/create-account" style={{ color: "var(--text)" }}>Sign In / Register</Link>}
        {adminUnlocked && <button onClick={logoutAdmin}>Exit Admin Mode</button>}
      </main>
    </div>
  );
}

const PAGES = {
  "/": "Home",
  "/north-conference": "North Conference",
  "/south-conference": "South Conference",
  "/east-conference": "East Conference",
  "/west-conference": "West Conference",
  "/world-cup": "World Cup",
  "/champions-league": "Champions League",
  "/finalissima": "FIFA Finalissima",
  "/uefa-super-cup": "UEFA Super Cup",
  "/manager-profile": "Profile",
  "/admin-profile": "Admin Profile",
  "/calendar": "Calendar",
  "/admin-calendar": "Admin Calendar",
  "/manager-rankings": "Rankings",
  "/eawards": "eAwards",
  "/settings": "Settings",
};

function AppInner() {
  const { lockActive, ready, isPageShutDown } = useMaintenance();
  const { pathname } = useLocation();

  if (!ready) return <div style={{ minHeight: "100dvh", background: "var(--bg)" }} />;

  // Whole-site lock: visitors only get the maintenance screen or the calendar.
  if (lockActive) {
    return (
      <>
        <AutoRefresher />
        {pathname === "/calendar" ? <Placeholder title="Calendar" /> : <MaintenanceScreen />}
      </>
    );
  }

  return (
    <>
      <BackgroundMusic />
      <SoundEffects />
      <AutoRefresher />
      <ManagerViewBadge />
      {isPageShutDown(pathname) ? <MaintenanceScreen variant="page" /> : (
        <Routes>
          <Route path="/create-account" element={<CreateAccountPage />} />
          {Object.entries(PAGES).map(([path, title]) => (
            <Route key={path} path={path} element={<Placeholder title={title} />} />
          ))}
        </Routes>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AdminProvider>
          <MaintenanceProvider>
            <MusicProvider>
              <BrowserRouter>
                <AppInner />
              </BrowserRouter>
            </MusicProvider>
          </MaintenanceProvider>
        </AdminProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
