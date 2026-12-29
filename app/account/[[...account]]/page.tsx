import type { Metadata } from "next";
import { UserProfile } from "@clerk/nextjs";
import { PlanBox } from "@/components/PlanBox";
import { PublicProfileForm } from "@/components/PublicProfileForm";
import { chatAllowance } from "@/lib/aiLimits";
import { getProfile, myProfile } from "@/lib/profiles";
import { syncSubscription } from "@/lib/subscription";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Account Settings", index: false, description: "Manage your Podium account: edit your public profile, name, email address, profile picture and sign-in options." });

// Signed-out visitors are sent to /sign-in first (see proxy.ts).
export default async function AccountPage() {
  let me = await myProfile().catch((err) => { console.error("Account: loading the profile failed:", err); return null; });
  // Stripe's "Manage plan" page comes back here, so pick up any change straight away.
  if (me?.stripe_subscription_id) {
    try {
      await syncSubscription(me.stripe_subscription_id);
      me = (await getProfile(me.id)) ?? me;
    } catch (err) {
      console.error("Account: checking the subscription failed:", err);
    }
  }
  const plan = me && (await chatAllowance({ id: `u-${me.id}`, tier: me.tier }));

  return (
    <section className="wrap page-top account-page">
      <p className="eyebrow">Your account</p>
      <h1 className="display account-title">Account settings</h1>
      <p className="muted account-intro">Edit your public profile below. Further down, change your name, email address, profile picture or how you sign in.</p>

      {me && plan && <PlanBox plan={plan} subscribed={!!me.stripe_subscription_id} endsAt={me.pro_ends_at} />}

      <div id="public-profile" className="account-section">
        {me ? (
          <PublicProfileForm
            initial={{
              username: me.username ?? "", bio: me.bio ?? "", location: me.location ?? "", sports: me.sports ?? [],
              website: me.website ?? "", instagram: me.instagram ?? "", tiktok: me.tiktok ?? "", x: me.x ?? "", youtube: me.youtube ?? "", strava: me.strava ?? "", is_public: me.is_public,
            }}
          />
        ) : (
          <p className="admin-note" role="alert">Sorry, your profile couldn&rsquo;t be loaded. Please refresh in a moment.</p>
        )}
      </div>

      <h2 className="account-subtitle">Name, email, picture and sign-in</h2>
      <p className="muted account-intro">Click <strong>Update profile</strong> to change your name or upload your own profile picture instead of the one from Google.</p>
      <div className="account-box">
        <UserProfile />
      </div>
    </section>
  );
}
