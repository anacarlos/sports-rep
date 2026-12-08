// Clerk reads the sign-in session on each request, so pages and server code can tell who's signed in.
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Pages that need a signed-in user. Anyone else is sent to /sign-in first.
// (The admin page also checks that the user is an admin: see lib/adminAccess.ts.)
const needsSignIn = createRouteMatcher(["/admin(.*)", "/account(.*)", "/kits(.*)", "/favorites(.*)"]);

export default clerkMiddleware(
  async (auth, req) => {
    if (needsSignIn(req)) await auth.protect();
  },
  // Use Podium's own sign-in pages, not Clerk's hosted ones.
  { signInUrl: "/sign-in", signUpUrl: "/sign-up" },
);

export const config = {
  matcher: [
    // Everything except Next.js internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for Clerk's own address and for API routes.
    "/__clerk/:path*",
    "/(api|trpc)(.*)",
  ],
};
