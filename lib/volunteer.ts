// Volunteering at Podium events: the roles, what volunteers get and how it works.
// Demo content, like the catalogue. Sign-up isn't open yet, so the form stores nothing.
export type Role = { id: string; title: string; text: string; hours: string; /** Which events need this role. */ where: string };

export const ROLES: Role[] = [
  { id: "marshal", title: "Course marshal", text: "Stand at a turn or crossing, point the way and cheer people on. The role that keeps everyone safe and on course.", hours: "3–4 hours", where: "Runs, trail runs and rides" },
  { id: "water", title: "Water and feed station", text: "Pour drinks, hand out gels and keep the table stocked. Busy, loud and a lot of fun.", hours: "3 hours", where: "Runs, trail runs and rides" },
  { id: "registration", title: "Registration and kit", text: "Welcome people, check names and hand out numbers and swim caps before the start.", hours: "2–3 hours, early start", where: "Every event" },
  { id: "finish", title: "Finish line", text: "Hand out medals and water, and be the first smile people see when they finish.", hours: "3 hours", where: "Every event" },
  { id: "water-safety", title: "Water safety spotter", text: "Watch swimmers from the shore or a support boat. Needs a current lifeguard or water safety qualification.", hours: "2–3 hours", where: "Swims" },
  { id: "court", title: "Court and pitch crew", text: "Keep scores, set up nets and goals, and keep matches moving to time.", hours: "4 hours", where: "Tennis and football" },
];

export const PERKS: [string, string][] = [
  ["A volunteer tee", "A Podium volunteer T-shirt to wear on the day and keep."],
  ["Fed and watered", "Breakfast or lunch, depending on your shift, plus hot drinks all day."],
  ["A free place", "Help at two events and get a free entry to any Podium event."],
  ["Briefed and supported", "A short briefing before your shift and a team lead to ask on the day."],
];

export const STEPS: [string, string][] = [
  ["Tell us when you're free", "Choose an event and the role you'd like. No experience needed for most roles."],
  ["Get your briefing", "About two weeks before, you'd get your shift time, meeting point and a short guide to your role."],
  ["Help on the day", "Arrive at your meeting point, collect your tee and meet your team lead."],
];
