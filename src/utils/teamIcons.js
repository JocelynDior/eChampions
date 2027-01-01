// Team icons you upload to public/images/teams/<competition>/.
// Add one line per team, for example:
//   "Red Lions": "/images/teams/east/red-lions.png",
export const LOCAL_TEAM_ICONS = {
  // East Conference
  "Barcelona": "/images/teams/east/barcelona.png",
  "FC Barcelona": "/images/teams/east/barcelona.png",
  "Barca": "/images/teams/east/barcelona.png",
  "Real Madrid": "/images/teams/east/real-madrid.png",
  "PSG": "/images/teams/east/psg.png",
  "Paris Saint-Germain": "/images/teams/east/psg.png",
  "Paris SG": "/images/teams/east/psg.png",
  "AC Milan": "/images/teams/east/ac-milan.png",
  "Milan": "/images/teams/east/ac-milan.png",
  "Inter Milan": "/images/teams/east/inter-milan.png",
  "Inter": "/images/teams/east/inter-milan.png",
  "Internazionale": "/images/teams/east/inter-milan.png",
  "Internazionale Milano": "/images/teams/east/inter-milan.png",
  "Atletico Madrid": "/images/teams/east/atletico-madrid.png",
  "Atlético Madrid": "/images/teams/east/atletico-madrid.png",
  "Atletico": "/images/teams/east/atletico-madrid.png",
  "Dortmund": "/images/teams/east/dortmund.png",
  "Borussia Dortmund": "/images/teams/east/dortmund.png",
  "BVB": "/images/teams/east/dortmund.png",
  "Juventus": "/images/teams/east/juventus.png",
  "Juventus FC": "/images/teams/east/juventus.png",
  "Juve": "/images/teams/east/juventus.png",
  // West Conference
  "Arsenal": "/images/teams/west/arsenal.png",
  "Manchester United": "/images/teams/west/manchester-united.png",
  "Man United": "/images/teams/west/manchester-united.png",
  "Man Utd": "/images/teams/west/manchester-united.png",
  "Manchester City": "/images/teams/west/manchester-city.png",
  "Man City": "/images/teams/west/manchester-city.png",
  "Chelsea": "/images/teams/west/chelsea.png",
  "Liverpool": "/images/teams/west/liverpool.png",
  "Tottenham Hotspurs": "/images/teams/west/tottenham-hotspurs.png",
  "Tottenham Hotspur": "/images/teams/west/tottenham-hotspurs.png",
  "Tottenham": "/images/teams/west/tottenham-hotspurs.png",
  "Spurs": "/images/teams/west/tottenham-hotspurs.png",
  "Galatasaray": "/images/teams/west/galatasaray.png",
  "Galatasaray SK": "/images/teams/west/galatasaray.png",
  "Newcastle United": "/images/teams/west/newcastle-united.png",
  "Newcastle": "/images/teams/west/newcastle-united.png",
  // National teams
  "Spain": "/images/teams/national/spain.png",
  "France": "/images/teams/national/france.png",
  "Argentina": "/images/teams/national/argentina.png",
  "Brazil": "/images/teams/national/brazil.png",
  "Belgium": "/images/teams/national/belgium.png",
  "Italy": "/images/teams/national/italy.png",
  "England": "/images/teams/national/england.png",
  "Germany": "/images/teams/national/germany.png",
  "Netherlands": "/images/teams/national/netherlands.png",
  "Senegal": "/images/teams/national/senegal.png",
  "Morocco": "/images/teams/national/morocco.png",
  "Croatia": "/images/teams/national/croatia.png",
  "Colombia": "/images/teams/national/colombia.png",
  "Holland": "/images/teams/national/netherlands.png",
  "Norway": "/images/teams/national/norway.png",
  "Nigeria": "/images/teams/national/nigeria.png",
  "Portugal": "/images/teams/national/portugal.png",
};

// Lookups ignore capitals.
const TEAM_ICONS = Object.fromEntries(
  Object.entries(LOCAL_TEAM_ICONS).map(([name, path]) => [name.toLowerCase(), path])
);

export function getTeamIcon(teamName) {
  if (!teamName) return null;
  return TEAM_ICONS[teamName.toLowerCase()] || null;
}
