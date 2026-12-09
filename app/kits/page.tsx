import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { KitManager } from "@/components/KitManager";
import { getProduct } from "@/lib/catalog";
import type { Kit } from "@/lib/kitFields";
import { listKits } from "@/lib/kits";
import { myProfile } from "@/lib/profiles";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "My Kits", index: false, description: "Put together your Podium pieces for an event or for training, and show your kits on your public profile." });

// Signed-out visitors are sent to /sign-in first (see proxy.ts).
export default async function KitsPage({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  await connection();
  const me = await myProfile().catch(() => null);
  let kits: Kit[] | null = null;
  if (me) kits = await listKits(me.id).catch((err) => { console.error("Kits: loading failed:", err); return null; });

  // "Add to a kit" on a product page opens the new-kit form with that piece already picked.
  const add = (await searchParams).add;
  const preselect = add && getProduct(add) ? add : undefined;

  return (
    <section className="wrap page-top kits-page">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="display admin-title">My kits</h1>
          <p className="muted account-intro">
            Put together the Podium pieces you&rsquo;d wear, for an event or just for training. Your kits show on your public profile.
          </p>
        </div>
        {me?.username && <Link href={`/u/${me.username}`} className="btn btn-ghost">View my profile ↗</Link>}
      </div>

      {kits === null
        ? <p className="admin-note" role="alert">Sorry, your kits couldn&rsquo;t be loaded. Please refresh in a moment.</p>
        : <KitManager kits={kits} preselect={preselect} isPublic={me?.is_public ?? true} />}
    </section>
  );
}
