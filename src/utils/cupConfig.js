// Competitions that use the knockout Submit Result flow: pick opponent + stage.
export const CUP_LEAGUES = new Set(["worldcup", "champions"]);

// Cups have their own 8-team rosters, so no league feeds the opponent pool.
export const DOMESTIC_LEAGUE_KEYS = [];

// 8 teams. Every leg is its own stage option.
export const CUP_STAGES = [
  "Quarter-Final – 1st Leg",
  "Quarter-Final – 2nd Leg",
  "Semi-Final – 1st Leg",
  "Semi-Final – 2nd Leg",
  "Final",
];
