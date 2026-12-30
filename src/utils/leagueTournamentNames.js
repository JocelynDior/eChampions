// Maps each page's LEAGUE key to the lowercase competition name used in the
// calendar (career_calendarEvents → tournaments[].name).
export const LEAGUE_TOURNAMENT_NAMES = {
  north:        "north conference",
  south:        "south conference",
  east:         "east conference",
  west:         "west conference",
  worldcup:     "world cup",
  champions:    "champions league",
  finalissima:  "fifa finalissima",
  uefasupercup: "uefa super cup",
};

export function getTournamentKey(league) {
  return LEAGUE_TOURNAMENT_NAMES[league] || String(league || "").replace(/_/g, " ");
}
