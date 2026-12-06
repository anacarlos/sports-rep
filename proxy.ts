// Clerk reads the sign-in session on each request, so pages and server code can tell who's signed in.
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    // Everything except Next.js internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for Clerk's own address and for API routes.
    "/__clerk/:path*",
    "/(api|trpc)(.*)",
  ],
};
