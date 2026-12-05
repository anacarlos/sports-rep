import type { Metadata } from "next";
import { connection } from "next/server";
import { SubscriberAdmin } from "@/components/SubscriberAdmin";
import { adminEnabled } from "@/lib/adminAccess";
import { listSubscribers, type Subscriber } from "@/lib/newsletter";

export const metadata: Metadata = {
  title: "Admin: newsletter subscribers",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await connection(); // Always load the latest list, never a saved copy.

  let rows: Subscriber[] | null = null;
  if (adminEnabled()) {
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

      {!adminEnabled() ? (
        <div className="admin-note">
          <p><strong>The admin page is turned off on the live site.</strong></p>
          <p className="muted">It doesn&rsquo;t have sign-in yet, so for now it only works on your own computer.</p>
        </div>
      ) : rows === null ? (
        <p className="admin-note" role="alert">Sorry, the list couldn&rsquo;t be loaded from Supabase. Please refresh in a moment.</p>
      ) : (
        <SubscriberAdmin rows={rows} />
      )}
    </section>
  );
}
