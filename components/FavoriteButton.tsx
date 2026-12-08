"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useFavorites } from "./ProfileProvider";

export function HeartIcon({ filled = false, size = 18 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
    </svg>
  );
}

/** A heart that saves a product to the signed-in person's favourites. Signed out, it goes to sign in. */
export function FavoriteButton({ slug, name, variant = "card" }: { slug: string; name: string; variant?: "card" | "page" }) {
  const { isSignedIn } = useUser();
  const { favorites, toggleFavorite } = useFavorites();
  const router = useRouter();
  const on = !!favorites?.includes(slug);

  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isSignedIn) { router.push("/sign-in"); return; }
    if (favorites) toggleFavorite(slug);
  };

  return (
    <button
      type="button" className={`fav-btn fav-${variant}`} aria-pressed={on} onClick={click}
      aria-label={on ? `Remove ${name} from your favourites` : `Add ${name} to your favourites`}
      title={isSignedIn ? undefined : "Sign in to save favourites"}
    >
      <HeartIcon filled={on} size={variant === "page" ? 18 : 17} />
      {variant === "page" && <span>{on ? "In your favourites" : "Add to favourites"}</span>}
    </button>
  );
}
