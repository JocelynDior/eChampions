// Pages the admin can shut down. Home and Settings are left out on purpose.
const page = (key, label, path = `/${key}`) => ({ key, label, path });

export const SHUTDOWN_PAGE_GROUPS = [
  { label: "Conferences", pages: ["North", "South", "East", "West"].map(n => page(`${n.toLowerCase()}-conference`, `${n} Conference`)) },
  { label: "Cups", pages: [page("world-cup", "World Cup"), page("champions-league", "Champions League")] },
  { label: "Super Cups", pages: [page("finalissima", "FIFA Finalissima"), page("uefa-super-cup", "UEFA Super Cup")] },
  { label: "Other", pages: [page("calendar", "Calendar"), page("manager-rankings", "Rankings"), page("manager-profile", "Profile"), page("eawards", "eAwards")] },
];

export const SHUTDOWN_PAGES = SHUTDOWN_PAGE_GROUPS.flatMap(g => g.pages);

export function pageKeyForPath(pathname) {
  const clean = (pathname || "").replace(/\/+$/, "") || "/";
  return SHUTDOWN_PAGES.find(p => p.path === clean)?.key || null;
}
