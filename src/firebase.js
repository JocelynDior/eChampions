import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, get, push, update, remove } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAIeF0RCdc16-CsXlk06JVYclXjbkzjm7Q",
  authDomain: "echampions-5904c.firebaseapp.com",
  databaseURL: "https://echampions-5904c-default-rtdb.firebaseio.com",
  projectId: "echampions-5904c",
  storageBucket: "echampions-5904c.firebasestorage.app",
  messagingSenderId: "874074770511",
  appId: "1:874074770511:web:03c610b04d993b5bcbae3a"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);

export const PATHS = {
  posts: "career_posts",
  stories: "career_stories",
  teamIcons: "career_team_icons",
  managerKeys: "career_manager_keys",
  playedOpponents: "career_played_opponents",
  fixtures: "career_fixtures",
  rankings: "career_rankings",
  awards: "career_awards",
  awardsHero: "career_awards_hero",
  accounts: "career_accounts",
  globalSettings: "career_global_settings",
  leagueSettings: (league) => `career_${league}_settings`,
  table: (league, season) => `career_${league}/seasons/season_${season}/table`,
  results: (league, season) => `career_${league}/seasons/season_${season}/results`,
  pendingResults: (league, season) => `career_${league}/seasons/season_${season}/pending_results`,
  topScorers: (league, season) => `career_${league}/seasons/season_${season}/top_scorers`,
  topAssistants: (league, season) => `career_${league}/seasons/season_${season}/top_assistants`,
  managerHistory: (league, season) => `career_${league}/seasons/season_${season}/manager_history`,
  // Club management
  clubObjectives: (teamName) => `career_team_management/${teamName}/objectives`,
  clubInfo: (teamName) => `career_team_management/${teamName}/info`,
  clubFans: (teamName) => `career_team_management/${teamName}/fans`,
  teamHistory: (uid) => `career_accounts/${uid}/teamHistory`,
};

export { ref, set, get, push, update, remove };
