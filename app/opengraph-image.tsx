import { ImageResponse } from "next/og";
import { SITE } from "@/lib/catalog";

export const alt = `${SITE.wordmark}: considered sportswear and curated events`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social share card in the design's hero palette: cream to umber, white headline.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center",
          padding: 80, color: "#FFFFFF", textAlign: "center",
          background: "linear-gradient(165deg, #EDDFCC 0%, #D8C5AC 30%, #C8917F 62%, #4F2C22 100%)",
        }}
      >
        <div style={{ fontSize: 120, fontWeight: 300, letterSpacing: -5, lineHeight: 1 }}>Move well. Feel better.</div>
        <div style={{ fontSize: 34, marginTop: 34, opacity: 0.92 }}>Considered sportswear and curated events.</div>
        <div style={{ position: "absolute", top: 48, left: 64, fontSize: 40, letterSpacing: -2, color: "#15170F" }}>{SITE.wordmark}</div>
      </div>
    ),
    size,
  );
}
