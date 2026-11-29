import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sports Rep",
  description: "Scores, teams and schedules from around the league.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site">
          <div className="container">
            <Link href="/" className="logo">Sports<span>Rep</span></Link>
            <nav>
              <Link href="/">Home</Link>
              <Link href="/teams">Teams</Link>
              <Link href="/schedule">Schedule</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="site">
          <div className="container">© 2026 Sports Rep. Demo data only.</div>
        </footer>
      </body>
    </html>
  );
}
