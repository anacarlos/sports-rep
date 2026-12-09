import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { AuthLayout } from "@/components/AuthLayout";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Sign In", index: false, description: "Sign in to Podium with Google, GitHub or your email to manage your profile, kits and favourites." });

export default function SignInPage() {
  return (
    <AuthLayout pill="Welcome back" quote="Sign in with Google or GitHub in one click. Your bag and noted entries still stay on this device for now.">
      <SignIn />
    </AuthLayout>
  );
}
