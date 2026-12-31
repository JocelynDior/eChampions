import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AdminProvider } from "./context/AdminContext";
import { MaintenanceProvider, useMaintenance } from "./context/MaintenanceContext";
import { MusicProvider } from "./context/MusicContext";
import { ToastProvider } from "./context/ToastContext";
import ErrorBoundary from "./components/ErrorBoundary";
import BackgroundMusic from "./components/BackgroundMusic";
import SoundEffects from "./components/SoundEffects";
import AutoRefresher from "./components/AutoRefresher";
import ManagerViewBadge from "./components/ManagerViewBadge";
import MaintenanceScreen from "./components/MaintenanceScreen";
import BottomNavBar from "./components/BottomNavBar";
import FeedPage from "./pages/FeedPage";
import NorthPage from "./pages/NorthPage";
import SouthPage from "./pages/SouthPage";
import EastPage from "./pages/EastPage";
import WestPage from "./pages/WestPage";
import WorldCupPage from "./pages/WorldCupPage";
import ChampionsLeaguePage from "./pages/ChampionsLeaguePage";
import FinalissimaPage from "./pages/FinalissimaPage";
import UefaSuperCupPage from "./pages/UefaSuperCupPage";
import CalendarPage from "./pages/CalendarPage";
import AdminCalendarPage from "./pages/AdminCalendarPage";
import ManagerRankingsPage from "./pages/ManagerRankingsPage";
import EAwardsPage from "./pages/EAwardsPage";
import RulesAndTutorialsPage from "./pages/RulesAndTutorialsPage";
import SettingsPage from "./pages/SettingsPage";
import ManagerProfilePage from "./pages/ManagerProfilePage";
import AdminProfilePage from "./pages/AdminProfilePage";
import CreateAccountPage from "./pages/CreateAccountPage";

function AppInner() {
  const { lockActive, ready, isPageShutDown } = useMaintenance();
  const { pathname } = useLocation();

  if (!ready) return <div style={{ minHeight: "100dvh", background: "var(--bg)" }} />;

  // Whole-site lock: visitors only get the maintenance screen or the calendar.
  if (lockActive) {
    return (
      <>
        <AutoRefresher />
        {pathname === "/calendar" ? <CalendarPage /> : <MaintenanceScreen />}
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
          <Route path="/" element={<FeedPage />} />
          <Route path="/north-conference" element={<NorthPage />} />
          <Route path="/south-conference" element={<SouthPage />} />
          <Route path="/east-conference" element={<EastPage />} />
          <Route path="/west-conference" element={<WestPage />} />
          <Route path="/world-cup" element={<WorldCupPage />} />
          <Route path="/champions-league" element={<ChampionsLeaguePage />} />
          <Route path="/finalissima" element={<FinalissimaPage />} />
          <Route path="/uefa-super-cup" element={<UefaSuperCupPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/admin-calendar" element={<AdminCalendarPage />} />
          <Route path="/create-account" element={<CreateAccountPage />} />
          <Route path="/manager-rankings" element={<ManagerRankingsPage />} />
          <Route path="/eawards" element={<EAwardsPage />} />
          <Route path="/rules-tutorials" element={<RulesAndTutorialsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/manager-profile" element={<ManagerProfilePage />} />
          <Route path="/admin-profile" element={<AdminProfilePage />} />
        </Routes>
      )}
      <BottomNavBar />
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
              <BrowserRouter basename={import.meta.env.BASE_URL}>
                <AppInner />
              </BrowserRouter>
            </MusicProvider>
          </MaintenanceProvider>
        </AdminProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
