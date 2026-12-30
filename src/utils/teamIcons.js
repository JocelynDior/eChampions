// Team icons you upload to public/images/teams/<competition>/.
// Add one line per team, for example:
//   "Red Lions": "/images/teams/east/red-lions.png",
export const LOCAL_TEAM_ICONS = {
};

// Lookups ignore capitals.
const TEAM_ICONS = Object.fromEntries(
  Object.entries(LOCAL_TEAM_ICONS).map(([name, path]) => [name.toLowerCase(), path])
);

export function getTeamIcon(teamName) {
  if (!teamName) return null;
  return TEAM_ICONS[teamName.toLowerCase()] || null;
}
