// The public profile fields people fill in themselves, and the rules for them.
// Used by the form in the browser and checked again on the server. Matches the checks in
// supabase/migrations/…_add_public_profile_fields.sql.

export const PROFILE_SPORTS = ["Running", "Trail", "Hiking", "Swimming", "Cycling", "Triathlon", "Tennis", "Football", "Yoga", "Gym"] as const;
export const MAX_SPORTS = 6;
export const BIO_MAX = 280;

export type PublicFields = {
  username: string; bio: string; location: string; sports: string[];
  website: string; instagram: string; tiktok: string; x: string; youtube: string; strava: string; is_public: boolean;
};
export type PublicFieldErrors = Partial<Record<keyof PublicFields, string>>;

const INSTAGRAM = /^[A-Za-z0-9._]{1,30}$/;
const TIKTOK = /^[A-Za-z0-9._]{2,24}$/;
const STRAVA = /^[A-Za-z0-9_-]{1,40}$/;
const X = /^[A-Za-z0-9_]{1,15}$/;
const YOUTUBE = /^[A-Za-z0-9._-]{3,30}$/;
export const USERNAME_RULE = /^[a-z0-9_]{3,30}$/;

/** Usernames that would clash with pages or look official. */
export const RESERVED_USERNAMES = new Set(["admin", "administrator", "podium", "support", "help", "account", "settings", "staff", "team", "official", "me", "null", "undefined", "api", "u", "sign-in", "sign-up"]);

/** Turns "@name", "instagram.com/name" or "https://www.tiktok.com/@name?x=1" into just "name". */
export function handleFrom(input: string, host: string): string {
  let s = input.trim();
  const at = s.toLowerCase().indexOf(`${host}/`);
  if (at !== -1) s = s.slice(at + host.length + 1);
  s = s.replace(/^@/, "").split(/[/?#]/)[0];
  if (host === "strava.com") s = s.replace(/^athletes\//, "");
  return s;
}

/** Strava links look like strava.com/athletes/<id>, so keep what comes after "athletes/". */
function stravaFrom(input: string) {
  const s = input.trim();
  const m = s.match(/strava\.com\/athletes\/([^/?#]+)/i);
  return m ? m[1] : s.replace(/^@/, "");
}

/** Cleans up what was typed and checks it. */
export function checkPublicFields(input: Record<string, unknown>) {
  const str = (k: string) => String(input[k] ?? "").trim();
  let website = str("website");
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  const sports = (Array.isArray(input.sports) ? input.sports : [])
    .map(String).filter((s, i, all) => (PROFILE_SPORTS as readonly string[]).includes(s) && all.indexOf(s) === i);

  const values: PublicFields = {
    username: str("username").replace(/^@/, "").toLowerCase(),
    bio: str("bio").replace(/\r\n/g, "\n"),
    location: str("location"),
    sports,
    website,
    instagram: handleFrom(str("instagram"), "instagram.com"),
    tiktok: handleFrom(str("tiktok"), "tiktok.com"),
    x: handleFrom(handleFrom(str("x"), "twitter.com"), "x.com"),
    youtube: handleFrom(str("youtube"), "youtube.com"),
    strava: stravaFrom(str("strava")),
    is_public: input.is_public === true || input.is_public === "on",
  };

  const errors: PublicFieldErrors = {};
  if (!USERNAME_RULE.test(values.username)) errors.username = "Use 3 to 30 lowercase letters, numbers or underscores, like ana_runs.";
  else if (RESERVED_USERNAMES.has(values.username)) errors.username = "That username is reserved. Please pick another.";
  if (values.bio.length > BIO_MAX) errors.bio = `Keep your bio to ${BIO_MAX} characters.`;
  if (values.location.length > 60) errors.location = "Keep your location to 60 characters.";
  if (values.sports.length > MAX_SPORTS) errors.sports = `Pick up to ${MAX_SPORTS} sports.`;
  if (values.website) {
    let ok = values.website.length <= 200;
    try { const u = new URL(values.website); ok = ok && (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes("."); } catch { ok = false; }
    if (!ok) errors.website = "Please enter a full web address, like https://yoursite.com.";
  }
  if (values.instagram && !INSTAGRAM.test(values.instagram)) errors.instagram = "Enter your Instagram username, like ana.runs.";
  if (values.tiktok && !TIKTOK.test(values.tiktok)) errors.tiktok = "Enter your TikTok username, like anaruns.";
  if (values.x && !X.test(values.x)) errors.x = "Enter your X username, like anaruns (up to 15 characters).";
  if (values.youtube && !YOUTUBE.test(values.youtube)) errors.youtube = "Enter your YouTube handle, like anaruns.";
  if (values.strava && !STRAVA.test(values.strava)) errors.strava = "Enter your Strava athlete link or number.";

  return { values, errors, ok: Object.keys(errors).length === 0 };
}

export const instagramUrl = (h: string) => `https://www.instagram.com/${encodeURIComponent(h)}/`;
export const tiktokUrl = (h: string) => `https://www.tiktok.com/@${encodeURIComponent(h)}`;
export const xUrl = (h: string) => `https://x.com/${encodeURIComponent(h)}`;
export const youtubeUrl = (h: string) => `https://www.youtube.com/@${encodeURIComponent(h)}`;
export const stravaUrl = (h: string) => `https://www.strava.com/athletes/${encodeURIComponent(h)}`;
