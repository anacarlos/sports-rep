import { myProfile, type Profile } from "./profiles";

// Who can use /admin: only signed-in users whose row in the Supabase `profiles` table has role "admin".
// Admins can change roles on /admin/users, or in Supabase's SQL editor (after the person has signed in once):
//   update public.profiles set role = 'admin' where email = 'their@email.com';
// The pages and every admin action check this, so a non-admin can't read or change anything.
export type AdminCheck = "admin" | "signed-out" | "not-admin";

/** The signed-in person's access, and their profile. */
export async function adminSession(): Promise<{ access: AdminCheck; me: Profile | null }> {
  let me: Profile | null;
  try {
    me = await myProfile();
  } catch (err) {
    console.error("Admin: checking the profile failed:", err);
    return { access: "not-admin", me: null };
  }
  if (!me) return { access: "signed-out", me };
  return { access: me.role === "admin" ? "admin" : "not-admin", me };
}

export async function checkAdmin(): Promise<AdminCheck> {
  return (await adminSession()).access;
}
