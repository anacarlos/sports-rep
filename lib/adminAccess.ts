// Who can use /admin. There's no sign-in yet, so for now ANYONE who opens /admin, on your
// computer or the live site, can see, edit and delete subscribers.
// When sign-in is added, replace this with a real check (and keep it in the admin actions too).
export function adminEnabled() {
  return true;
}
