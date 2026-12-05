// Who can use /admin. There's no sign-in yet, so the page only works while the site runs on
// your own computer (`npm run dev`). On the live site it stays off until sign-in is added:
// replace this check with a real one then.
export function adminEnabled() {
  return process.env.NODE_ENV === "development";
}
