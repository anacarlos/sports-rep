import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { AuthLayout } from "@/components/AuthLayout";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a Podium account with Google, GitHub or your email.",
  alternates: { canonical: "/sign-up" },
  robots: { index: false },
};

export default function SignUpPage() {
  return (
    <AuthLayout pill="Join Podium" quote="Create your account with Google or GitHub. No new password to remember.">
      <SignUp />
    </AuthLayout>
  );
}
