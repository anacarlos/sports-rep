// Server-side access to Supabase's Data API. The secret key bypasses row level security,
// so only import this from server code.
export type Db = { endpoint: string; headers: Record<string, string> };

/** The given table, or null when the Supabase settings aren't set. */
export const supabaseTable = (table: string) => connect(`rest/v1/${table}`);

/** A file in Supabase storage, as bucket/name. Null when the Supabase settings aren't set. */
export const supabaseStorage = (path: string) => connect(`storage/v1/object/${path}`);

function connect(path: string): Db | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url && !key) return null;
  if (!url || !key) throw new Error("Set both SUPABASE_URL and SUPABASE_SECRET_KEY, or neither.");
  return {
    endpoint: `${url}/${path}`,
    // New secret keys go in `apikey` only; the older service_role key is a JWT and needs both.
    headers: { apikey: key, ...(key.startsWith("eyJ") && { Authorization: `Bearer ${key}` }) },
  };
}

/** A failed Supabase request. `code` is Postgres's error code, such as 23505 for a duplicate. */
export class SupabaseError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
    this.name = "SupabaseError";
  }
}

/** Throws with Supabase's error code and message, leaving out details that can hold people's data. */
export async function checkSupabase(res: Response) {
  if (res.ok) return res;
  const err = (await res.json().catch(() => ({}))) as { code?: string; message?: string };
  throw new SupabaseError(`Supabase request failed (${res.status}): ${err.code ?? ""} ${err.message ?? ""}`.trim(), res.status, err.code);
}
