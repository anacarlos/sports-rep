import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { REFUNDS as doc } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: doc.title, path: doc.path, description: doc.description });

export default function RefundsPage() {
  return <LegalPage doc={doc} />;
}
