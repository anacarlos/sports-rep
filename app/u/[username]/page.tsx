import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { KitCard } from "@/components/KitCard";
import { ShareProfileButton } from "@/components/ShareProfileButton";
import { SocialIcon, type SocialKind } from "@/components/SocialIcon";
import { instagramUrl, stravaUrl, tiktokUrl, xUrl, youtubeUrl } from "@/lib/profileFields";
import type { Kit } from "@/lib/kitFields";
import { listKits } from "@/lib/kits";
import { getPublicProfile, myProfile, type PublicProfile } from "@/lib/profiles";
import { fitDescription, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ username: string }> };

const since = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Europe/London" });
const fullName = (p: PublicProfile) => [p.first_name, p.last_name].filter(Boolean).join(" ") || `@${p.username}`;

/** The public profile, or the owner's own private one (only they can see it). */
async function load(username: string): Promise<{ profile: PublicProfile; isOwner: boolean; isPrivate: boolean } | null> {
  const name = decodeURIComponent(username).toLowerCase();
  // Search engines skip Clerk (see proxy.ts), so auth() can't read a session for them: treat them as signed out.
  const [pub, userId] = await Promise.all([getPublicProfile(name).catch(() => null), auth().then((a) => a.userId, () => null)]);
  if (pub) return { profile: pub, isOwner: !!userId && userId === pub.id, isPrivate: false };
  if (!userId) return null;
  const me = await myProfile().catch(() => null);
  return me && me.username === name ? { profile: me, isOwner: true, isPrivate: true } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).username);
  if (!data) return pageMeta({ title: "Profile Not Found", description: "This Podium profile doesn't exist or is private.", index: false });
  const { profile, isPrivate } = data;
  const name = fullName(profile);
  // Links on profiles are added by users, so search engines shouldn't follow them.
  return {
    ...pageMeta({
      title: `${name} (@${profile.username})`,
      // The bio first, then a line about the page, so even a short bio makes a useful description.
      description: fitDescription([
        profile.bio ?? "",
        `${name}'s Podium profile: favourite sports, kits for upcoming events and links${profile.location ? `, from ${profile.location}` : ""}.`,
      ]),
      path: `/u/${profile.username}`,
    }),
    robots: { index: !isPrivate, follow: false },
  };
}

export default async function PublicProfilePage({ params }: Props) {
  const data = await load((await params).username);
  if (!data) notFound();
  const { profile: p, isOwner, isPrivate } = data;
  const name = fullName(p);
  // Kits only show when the person has made some.
  const kits: Kit[] = await listKits(p.id).catch((err) => { console.error("Profile: loading kits failed:", err); return []; });

  // rel: these are links people added themselves, so search engines shouldn't treat them as Podium's.
  const rel = "noopener noreferrer nofollow ugc";
  const links = [
    p.website && { href: p.website, label: new URL(p.website).hostname.replace(/^www\./, ""), kind: "Website" },
    p.instagram && { href: instagramUrl(p.instagram), label: `@${p.instagram}`, kind: "Instagram" },
    p.tiktok && { href: tiktokUrl(p.tiktok), label: `@${p.tiktok}`, kind: "TikTok" },
    p.x && { href: xUrl(p.x), label: `@${p.x}`, kind: "X" },
    p.youtube && { href: youtubeUrl(p.youtube), label: `@${p.youtube}`, kind: "YouTube" },
    p.strava && { href: stravaUrl(p.strava), label: "Strava", kind: "Strava" },
  ].filter(Boolean) as { href: string; label: string; kind: SocialKind }[];

  return (
    <section className="wrap page-top public-profile">
      {isPrivate && (
        <p className="admin-note profile-private-note" role="status">
          Your profile is private, so only you can see this page. Turn on &ldquo;Show my profile publicly&rdquo; in your account to share it.
        </p>
      )}

      <div className="pp-card">
        <div className="pp-head">
          {p.avatar_url
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={p.avatar_url} alt="" width={112} height={112} decoding="async" className="pp-avatar" />
            : <span className="pp-avatar" aria-hidden="true">{name.charAt(0)}</span>}
          <div className="pp-id">
            <h1 className="display pp-name">{name}</h1>
            <p className="pp-username">@{p.username}</p>
            <p className="muted pp-meta">
              {p.location && <span>{p.location}</span>}
              <span>Member since {since.format(new Date(p.created_at))}</span>
            </p>
          </div>
          <div className="pp-actions">
            {!isPrivate && <ShareProfileButton name={name} path={`/u/${p.username}`} />}
            {isOwner && <Link href="/account#public-profile" className="btn btn-ghost">Edit profile</Link>}
          </div>
        </div>

        {p.bio
          ? <p className="pp-bio">{p.bio}</p>
          : isOwner && <p className="muted pp-bio">You haven&rsquo;t written a bio yet. Add one in your account.</p>}

        {p.sports.length > 0 && (
          <div>
            <h2 className="pp-label">Favourite sports</h2>
            <ul className="pp-chips">{p.sports.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        )}

        {links.length > 0 && (
          <div>
            <h2 className="pp-label">Links</h2>
            <ul className="pp-links">
              {links.map((l) => (
                <li key={l.kind}>
                  <a href={l.href} target="_blank" rel={rel}>
                    <SocialIcon kind={l.kind} />
                    <span><span className="sr-only">{l.kind}: </span>{l.label}</span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {kits.length > 0 ? (
        <div className="pp-kits">
          <div className="pp-kits-head">
            <h2 className="pp-kits-title">{isOwner ? "My kits" : `${p.first_name || name}'s kits`}</h2>
            {isOwner && <Link href="/kits" className="btn btn-sm">Manage kits</Link>}
          </div>
          <div className="kit-list">{kits.map((k) => <KitCard key={k.id} kit={k} />)}</div>
        </div>
      ) : isOwner && (
        <p className="muted pp-kits-empty">
          Put together the pieces you&rsquo;d wear for an event and they&rsquo;ll show here. <Link href="/kits" className="pp-inline-link">Make a kit</Link>
        </p>
      )}
    </section>
  );
}
