"use client";

// Auto-profile: as soon as someone is signed in, their profile is made (or refreshed) in Supabase,
// and their role comes back so the menus know whether to show Admin.
// This only decides what the menus show; the admin page and its actions check the role on the server.
import { useUser } from "@clerk/nextjs";
import { createContext, useContext, useEffect, useState } from "react";
import { syncMyProfile } from "@/lib/profileActions";
import type { Role } from "@/lib/profiles";

const RoleContext = createContext<Role | null>(null);

export function useRole() {
  return useContext(RoleContext);
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, user } = useUser();
  const [role, setRole] = useState<Role | null>(null);
  // Runs again when the account changes (for example a new name), so the profile stays up to date.
  const key = isSignedIn && user ? `${user.id}:${user.updatedAt?.getTime() ?? ""}` : null;

  useEffect(() => {
    if (!key) { setRole(null); return; }
    let live = true;
    syncMyProfile().then((r) => { if (live) setRole(r?.role ?? null); });
    return () => { live = false; };
  }, [key]);

  return <RoleContext.Provider value={role}>{children}</RoleContext.Provider>;
}
