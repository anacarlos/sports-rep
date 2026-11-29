import { ImageResponse } from "next/og";
import { SITE } from "@/lib/catalog";

export const alt = `${SITE.name}: premium sportswear and signature events`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
          padding: 80, color: "#F4EFE6",
          background: "linear-gradient(160deg, #9FA9A6 0%, #8B8524 55%, #1B1E16 100%)",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 8, textTransform: "uppercase", color: "#EDDFCC" }}>{SITE.name.toLowerCase()}</div>
        <div style={{ fontSize: 84, fontWeight: 300, lineHeight: 1.05, marginTop: 24, maxWidth: 900 }}>Performance, refined.</div>
        <div style={{ fontSize: 32, marginTop: 28, color: "#EDDFCC", maxWidth: 900 }}>Premium sportswear and curated sporting events.</div>
      </div>
    ),
    size,
  );
}
