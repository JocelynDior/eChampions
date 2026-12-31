import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { db, auth, PATHS } from "../firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { ref, onValue, get, set, update } from "firebase/database";
import { LOCAL_TEAM_ICONS } from "../utils/teamIcons";

const AdminContext = createContext();

export function AdminProvider({ children }) {
  // adminUnlocked = the admin key has been verified on this browser.
  // managerView   = admin chose to "View as Manager" (uses their manager account).
  // isAdmin       = what the rest of the site checks: true only while in admin view,
  //                 so every manager feature behaves exactly as a manager would see it.
  const [adminUnlocked, setAdminUnlocked] = useState(() => {
    try { return localStorage.getItem("careerAdminMode") === "true"; } catch { return false; }
  });
  const [managerViewOn, setManagerViewOn] = useState(() => {
    try { return localStorage.getItem("careerManagerView") === "true"; } catch { return false; }
  });
  const managerView = adminUnlocked && managerViewOn;
  const isAdmin = adminUnlocked && !managerViewOn;
  const [manager, setManager] = useState(() => {
    try { return JSON.parse(localStorage.getItem("careerManagerSession")); } catch { return null; }
  });
  const [managerLoading, setManagerLoading] = useState(true);
  const [remoteTeamIcons, setRemoteTeamIcons] = useState({});

  // Firebase Auth keeps the manager signed in; the profile is cached for instant display.
  useEffect(() => onAuthStateChanged(auth, async user => {
    if (!user) { saveManager(null); logoutAdmin(); setManagerLoading(false); return; }
    try {
      if (!(await get(ref(db, `admins/${user.uid}`))).val()) logoutAdmin();
      const data = (await get(ref(db, `${PATHS.accounts}/${user.uid}`))).val();
      if (data) saveManager({ uid: user.uid, ...data });
    } catch (e) { console.error(e); }
    setManagerLoading(false);
  }), []);

  useEffect(() => {
    if (!manager?.uid) return;
    const unsub = onValue(ref(db, `${PATHS.accounts}/${manager.uid}`), snap => {
      const data = snap.val();
      if (data) {
        const updated = { uid: manager.uid, ...data };
        saveManager(updated);
      }
    });
    return () => unsub();
  }, [manager?.uid]);

  // Uploaded team icons live in career_team_icons — entries are either a plain URL
  // string (Navbar upload) or { imageUrl } (TeamIconUploadModal). Normalise both.
  useEffect(() => {
    const unsub = onValue(ref(db, PATHS.teamIcons), snap => {
      const data = snap.val() || {};
      const map = {};
      Object.entries(data).forEach(([name, val]) => {
        const url = typeof val === "string" ? val : val?.imageUrl;
        if (url) map[name] = url;
      });
      setRemoteTeamIcons(map);
    });
    return () => unsub();
  }, []);

  // Never leave the button on "Please wait": give up after 15 seconds and say why.
  function withTimeout(promise) {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("The server did not answer. Check your internet connection and try again.")), 15000)),
    ]);
  }

  function saveManager(m) {
    setManager(m);
    if (m) localStorage.setItem("careerManagerSession", JSON.stringify(m));
    else localStorage.removeItem("careerManagerSession");
  }

  const messages = {
    "auth/email-already-in-use": "That email already has an account. Use Sign In.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/operation-not-allowed": "Email sign-in is not enabled in Firebase yet.",
  };
  const failure = e => ({ success: false, error: messages[e.code] || e.message });

  // Admins are Firebase users whose uid is listed under admins/ in the database.
  async function loginAdmin(email, password) {
    const result = await loginManager({ email, password, adminOnly: true });
    if (result.success) {
      setAdminUnlocked(true);
      setManagerViewOn(false);
      localStorage.setItem("careerAdminMode", "true");
      localStorage.removeItem("careerManagerView");
    }
    return result;
  }

  function logoutAdmin() {
    setAdminUnlocked(false);
    setManagerViewOn(false);
    localStorage.removeItem("careerAdminMode");
    localStorage.removeItem("careerManagerView");
  }

  // Admin-only: true → view the site as a manager, false → back to admin view
  function setManagerView(on) {
    if (!adminUnlocked) return;
    setManagerViewOn(!!on);
    if (on) localStorage.setItem("careerManagerView", "true");
    else localStorage.removeItem("careerManagerView");
  }

  async function registerManager({ email, password, username }) {
    try {
      const all = (await withTimeout(get(ref(db, PATHS.accounts)))).val() || {};
      if (Object.values(all).some(a => a.username?.toLowerCase() === username.toLowerCase()))
        return { success: false, error: "Username already taken." };
      const { user } = await withTimeout(createUserWithEmailAndPassword(auth, email, password));
      const data = { username, role: "manager", team: null, profilePhoto: null, rank: null, createdAt: Date.now() };
      await withTimeout(set(ref(db, `${PATHS.accounts}/${user.uid}`), data));
      saveManager({ uid: user.uid, ...data });
      return { success: true };
    } catch (e) { return failure(e); }
  }

  async function loginManager({ email, password, adminOnly }) {
    try {
      const { user } = await withTimeout(signInWithEmailAndPassword(auth, email, password));
      const data = (await withTimeout(get(ref(db, `${PATHS.accounts}/${user.uid}`)))).val();
      if (!data) { await signOut(auth); return { success: false, error: "No manager profile for this account." }; }
      if (adminOnly && !(await get(ref(db, `admins/${user.uid}`))).val()) return { success: false, error: "This account is not an admin." };
      saveManager({ uid: user.uid, ...data });
      return { success: true };
    } catch (e) { return failure(e); }
  }

  function logoutManager() {
    logoutAdmin();
    saveManager(null);
    signOut(auth);
  }

  async function updateManagerField(uid, fields) {
    await update(ref(db, `${PATHS.accounts}/${uid}`), fields);
  }

  // Instantly reflect a freshly uploaded icon everywhere (the Firebase listener
  // above keeps it in sync afterwards).
  function updateTeamIcon(teamName, url) {
    if (!teamName || !url) return;
    setRemoteTeamIcons(prev => ({ ...prev, [teamName]: url }));
  }

  const teamIconsCache = useMemo(
    () => ({ ...LOCAL_TEAM_ICONS, ...remoteTeamIcons }),
    [remoteTeamIcons]
  );

  return (
    <AdminContext.Provider value={{
      isAdmin, adminUnlocked, managerView, setManagerView,
      loginAdmin, logoutAdmin,
      teamIconsCache,
      updateTeamIcon,
      manager, managerLoading,
      registerManager, loginManager, logoutManager,
      updateManagerField,
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
