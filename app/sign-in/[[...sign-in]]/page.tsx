import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { AuthLayout } from "@/components/AuthLayout";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Podium with Google, GitHub or your email.",
  alternates: { canonical: "/sign-in" },
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <AuthLayout pill="Welcome back" quote="Sign in with Google or GitHub in one click. Your bag and noted entries still stay on this device for now.">
      <SignIn />
    </AuthLayout>
  );
}
