import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { AuthLayout } from "@/components/AuthLayout";
import { LegalNote } from "@/components/LegalNote";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Create an Account", index: false, description: "Create a free Podium account with Google, GitHub or your email to save favourites, build kits and share your profile." });

export default function SignUpPage() {
  return (
    <AuthLayout pill="Join Podium" quote="Create your account with Google or GitHub. No new password to remember.">
      <div className="auth-stack">
        <SignUp />
        <LegalNote action="creating an account" />
      </div>
    </AuthLayout>
  );
}
