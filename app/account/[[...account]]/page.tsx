import type { Metadata } from "next";
import { UserProfile } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Account settings",
  description: "Change your name, email address and sign-in options.",
  robots: { index: false },
};

// Clerk's account box: name, email addresses, connected Google/GitHub accounts and security.
// Signed-out visitors are sent to /sign-in first (see proxy.ts).
export default function AccountPage() {
  return (
    <section className="wrap page-top account-page">
      <p className="eyebrow">Your account</p>
      <h1 className="display account-title">Account settings</h1>
      <p className="muted account-intro">Change your first and last name, your email address, or how you sign in.</p>
      <div className="account-box">
        <UserProfile />
      </div>
    </section>
  );
}
