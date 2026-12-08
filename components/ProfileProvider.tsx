"use client";

// Auto-profile: as soon as someone is signed in, their profile is made (or refreshed) in Supabase,
// and their role and username come back so the menus can show Admin and My profile.
// This only decides what the menus show; the admin page and its actions check the role on the server.
import { useUser } from "@clerk/nextjs";
import { createContext, useContext, useEffect, useState } from "react";
import { syncMyProfile } from "@/lib/profileActions";
import type { Role } from "@/lib/profiles";

type Me = { role: Role; username: string | null } | null;
const MeContext = createContext<Me>(null);

/** The signed-in person's role ("user" or "admin"), or null while loading or signed out. */
export function useRole() {
  return useContext(MeContext)?.role ?? null;
}

/** The signed-in person's username, for links to their public profile. */
export function useUsername() {
  return useContext(MeContext)?.username ?? null;
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, user } = useUser();
  const [me, setMe] = useState<Me>(null);
  // Runs again when the account changes (for example a new name), so the profile stays up to date.
  const key = isSignedIn && user ? `${user.id}:${user.updatedAt?.getTime() ?? ""}` : null;

  useEffect(() => {
    if (!key) { setMe(null); return; }
    let live = true;
    syncMyProfile().then((r) => { if (live) setMe(r); });
    // The account page fires this after saving, so a new username shows in the menu straight away.
    const again = () => syncMyProfile().then((r) => { if (live) setMe(r); });
    window.addEventListener("podium:profile-saved", again);
    return () => { live = false; window.removeEventListener("podium:profile-saved", again); };
  }, [key]);

  return <MeContext.Provider value={me}>{children}</MeContext.Provider>;
}
