"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Newsletter subscribers" },
  { href: "/admin/users", label: "Users and roles" },
  { href: "/admin/ai", label: "AI usage" },
];

/** Switches between the admin sections. */
export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav className="admin-tabs" aria-label="Admin sections">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={pathname === t.href ? "page" : undefined}>{t.label}</Link>
      ))}
    </nav>
  );
}
