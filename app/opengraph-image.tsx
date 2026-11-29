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
          padding: 80, color: "#FAF5FF",
          background: "linear-gradient(135deg, #7C3AED 0%, #6D28D9 55%, #4C1D95 100%)",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 8, textTransform: "uppercase", color: "#C4B5FD" }}>{SITE.name}</div>
        <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, marginTop: 24, maxWidth: 900 }}>Performance, refined.</div>
        <div style={{ fontSize: 32, marginTop: 28, color: "#EDE4FF", maxWidth: 900 }}>Premium sportswear and curated sporting events.</div>
      </div>
    ),
    size,
  );
}
