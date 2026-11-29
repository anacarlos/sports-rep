export type Team = {
  slug: string;
  name: string;
  city: string;
  sport: string;
  wins: number;
  losses: number;
  color: string;
};

export const teams: Team[] = [
  { slug: "harbor-hawks", name: "Harbor Hawks", city: "Bayport", sport: "Basketball", wins: 18, losses: 6, color: "#1d4ed8" },
  { slug: "summit-bears", name: "Summit Bears", city: "Ridgeview", sport: "Basketball", wins: 15, losses: 9, color: "#b45309" },
  { slug: "river-foxes", name: "River Foxes", city: "Millbrook", sport: "Soccer", wins: 12, losses: 4, color: "#c2410c" },
  { slug: "coastal-sharks", name: "Coastal Sharks", city: "Sandhaven", sport: "Soccer", wins: 9, losses: 7, color: "#0f766e" },
  { slug: "prairie-comets", name: "Prairie Comets", city: "Fairfield", sport: "Baseball", wins: 22, losses: 14, color: "#7c3aed" },
  { slug: "iron-wolves", name: "Iron Wolves", city: "Steelton", sport: "Baseball", wins: 19, losses: 17, color: "#475569" },
];

export type Game = {
  date: string;
  sport: string;
  home: string;
  away: string;
  venue: string;
  time: string;
};

export const games: Game[] = [
  { date: "2026-12-02", sport: "Basketball", home: "Harbor Hawks", away: "Summit Bears", venue: "Bayport Arena", time: "7:30 PM" },
  { date: "2026-12-04", sport: "Soccer", home: "River Foxes", away: "Coastal Sharks", venue: "Millbrook Park", time: "3:00 PM" },
  { date: "2026-12-06", sport: "Baseball", home: "Iron Wolves", away: "Prairie Comets", venue: "Steelton Field", time: "1:05 PM" },
  { date: "2026-12-09", sport: "Basketball", home: "Summit Bears", away: "Harbor Hawks", venue: "Ridgeview Center", time: "8:00 PM" },
  { date: "2026-12-12", sport: "Soccer", home: "Coastal Sharks", away: "River Foxes", venue: "Sandhaven Stadium", time: "5:30 PM" },
];

export const headlines = [
  { title: "Hawks extend win streak to seven", sport: "Basketball", summary: "A late three-pointer sealed a 98–95 win and kept Bayport atop the standings." },
  { title: "Foxes keeper posts fourth straight clean sheet", sport: "Soccer", summary: "Millbrook's defense has not conceded in over 360 minutes of play." },
  { title: "Comets clinch series with walk-off double", sport: "Baseball", summary: "Fairfield rallied from three runs down in the ninth to take the weekend set." },
];

export function formatDate(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
