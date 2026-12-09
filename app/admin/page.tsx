import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { AdminTabs } from "@/components/AdminTabs";
import { SubscriberAdmin } from "@/components/SubscriberAdmin";
import { checkAdmin } from "@/lib/adminAccess";
import { listSubscribers, type Subscriber } from "@/lib/newsletter";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Admin: Newsletter Subscribers", index: false, description: "Podium admin: view, edit and export newsletter subscribers." });

export default async function AdminPage() {
  await connection(); // Always load the latest list, never a saved copy.

  // Signed-out visitors never get here: proxy.ts sends them to /sign-in first.
  const access = await checkAdmin();

  let rows: Subscriber[] | null = null;
  if (access === "admin") {
    try {
      rows = await listSubscribers();
    } catch (err) {
      console.error("Admin: loading subscribers failed:", err);
    }
  }

  return (
    <section className="wrap page-top admin">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="display admin-title">Newsletter subscribers</h1>
        </div>
      </div>

      {access !== "admin" ? (
        <div className="admin-note">
          <p><strong>This page is for Podium admins only.</strong></p>
          <p className="muted">Your account doesn&rsquo;t have admin access. If you think it should, ask the site owner to add it.</p>
          <p><Link href="/" className="btn btn-ghost">Back to the home page</Link></p>
        </div>
      ) : (
        <>
          <AdminTabs />
          {rows === null
            ? <p className="admin-note" role="alert">Sorry, the list couldn&rsquo;t be loaded from Supabase. Please refresh in a moment.</p>
            : <SubscriberAdmin rows={rows} />}
        </>
      )}
    </section>
  );
}
