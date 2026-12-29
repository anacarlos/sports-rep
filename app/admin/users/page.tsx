import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { AdminTabs } from "@/components/AdminTabs";
import { ProfileAdmin } from "@/components/ProfileAdmin";
import { adminSession } from "@/lib/adminAccess";
import { listProfiles, type Profile } from "@/lib/profiles";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Admin: Users & Roles", index: false, description: "Podium admin: see every user profile and change names, roles and plans." });

export default async function AdminUsersPage() {
  await connection(); // Always load the latest list, never a saved copy.

  // Signed-out visitors never get here: proxy.ts sends them to /sign-in first.
  const { access, me } = await adminSession();

  let rows: Profile[] | null = null;
  if (access === "admin") {
    try {
      rows = await listProfiles();
    } catch (err) {
      console.error("Admin: loading profiles failed:", err);
    }
  }

  return (
    <section className="wrap page-top admin">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="display admin-title">Users and roles</h1>
        </div>
      </div>

      {access !== "admin" || !me ? (
        <div className="admin-note">
          <p><strong>This page is for Podium admins only.</strong></p>
          <p className="muted">Your account doesn&rsquo;t have admin access. If you think it should, ask the site owner to add it.</p>
          <p><Link href="/" className="btn btn-ghost">Back to the home page</Link></p>
        </div>
      ) : (
        <>
          <AdminTabs />
          {rows === null
            ? <p className="admin-note" role="alert">Sorry, the profiles couldn&rsquo;t be loaded from Supabase. Please refresh in a moment.</p>
            : <ProfileAdmin rows={rows} meId={me.id} />}
        </>
      )}
    </section>
  );
}
