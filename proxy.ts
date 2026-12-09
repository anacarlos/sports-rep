// Clerk reads the sign-in session on each request, so pages and server code can tell who's signed in.
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

// Pages that need a signed-in user. Anyone else is sent to /sign-in first.
// (The admin page also checks that the user is an admin: see lib/adminAccess.ts.)
const needsSignIn = createRouteMatcher(["/admin(.*)", "/account(.*)", "/kits(.*)", "/favorites(.*)"]);

// Search engines and link-preview bots. They never sign in and don't keep cookies.
const CRAWLER = /bot\b|bot\/|crawler|spider|slurp|facebookexternalhit|facebookcatalog|embedly|quora link preview|outbrain|pinterest|vkshare|w3c_validator|whatsapp|telegrambot|slackbot|discordbot|linkedinbot|redditbot|applebot|duckduckbot|bingpreview|yandex|baiduspider|semrush|ahrefs|lighthouse|chrome-lighthouse|google-inspectiontool|googleother|storebot-google|feedfetcher/i;

const clerk = clerkMiddleware(
  async (auth, req) => {
    if (needsSignIn(req)) await auth.protect();
  },
  // Use Podium's own sign-in pages, not Clerk's hosted ones.
  { signInUrl: "/sign-in", signUpUrl: "/sign-up" },
);

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  // With Clerk's development keys, a visitor without Clerk's cookie is first sent to Clerk to get one.
  // Crawlers don't keep cookies, so they'd bounce between Clerk and Podium forever and never see a page.
  // Public pages don't need a session, so crawlers skip Clerk there. Signed-in pages still go through it.
  if (CRAWLER.test(req.headers.get("user-agent") ?? "") && !needsSignIn(req)) return NextResponse.next();
  return clerk(req, event);
}

export const config = {
  matcher: [
    // Everything except Next.js internals and static files.
    "/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for Clerk's own address and for API routes.
    "/__clerk/:path*",
    "/(api|trpc)(.*)",
  ],
};
