import { currentUser } from "@clerk/nextjs/server";

// Who can use /admin: only signed-in users whose Clerk "public metadata" says {"role": "admin"}.
// To make someone an admin: Clerk dashboard → Users → pick the user → Metadata → Public → {"role": "admin"}.
// The page and every admin action check this, so a non-admin can't read or change subscribers.
export type AdminCheck = "admin" | "signed-out" | "not-admin";

export async function checkAdmin(): Promise<AdminCheck> {
  const user = await currentUser();
  if (!user) return "signed-out";
  return user.publicMetadata?.role === "admin" ? "admin" : "not-admin";
}
