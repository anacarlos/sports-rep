import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { COOKIES as doc } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: doc.title, path: doc.path, description: doc.description });

export default function CookiesPage() {
  return <LegalPage doc={doc} />;
}
