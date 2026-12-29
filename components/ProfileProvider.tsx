"use client";

// Auto-profile: as soon as someone is signed in, their profile is made (or refreshed) in Supabase,
// and their role, username and favourites come back so the menus and heart buttons can use them.
// This only decides what the menus show; the admin page and its actions check the role on the server.
import { useUser } from "@clerk/nextjs";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { setFavorite, syncMyProfile, type Me } from "@/lib/profileActions";

type Ctx = { me: Me | null; toggleFavorite: (slug: string) => void };
const MeContext = createContext<Ctx>({ me: null, toggleFavorite: () => {} });

/** The signed-in person's role ("user" or "admin"), or null while loading or signed out. */
export function useRole() {
  return useContext(MeContext).me?.role ?? null;
}

/** The signed-in person's plan ("free" or "pro"), or null while loading or signed out. For display only: the server checks it too. */
export function useTier() {
  return useContext(MeContext).me?.tier ?? null;
}

/** True when the signed-in person pays for Pro through Stripe, so there's a plan to manage. */
export function useSubscribed() {
  return useContext(MeContext).me?.subscribed ?? false;
}

/** The signed-in person's username, for links to their public profile. */
export function useUsername() {
  return useContext(MeContext).me?.username ?? null;
}

/** Favourite product slugs (null while loading or signed out), and a way to add or remove one. */
export function useFavorites() {
  const { me, toggleFavorite } = useContext(MeContext);
  return { favorites: me?.favorites ?? null, toggleFavorite };
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, user } = useUser();
  const [me, setMe] = useState<Me | null>(null);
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

  // The heart fills straight away; if saving fails it goes back to how it was.
  const meRef = useRef(me);
  useEffect(() => { meRef.current = me; }, [me]);
  const toggleFavorite = useCallback((slug: string) => {
    const m = meRef.current;
    if (!m) return;
    const before = m.favorites;
    const on = !before.includes(slug);
    const next = { ...m, favorites: on ? [slug, ...before] : before.filter((s) => s !== slug) };
    meRef.current = next;
    setMe(next);
    setFavorite(slug, on).then((list) => setMe((cur) => {
      if (!cur) return cur;
      const done = { ...cur, favorites: list ?? before };
      meRef.current = done;
      return done;
    }));
  }, []);

  const value = useMemo(() => ({ me, toggleFavorite }), [me, toggleFavorite]);
  return <MeContext.Provider value={value}>{children}</MeContext.Provider>;
}
