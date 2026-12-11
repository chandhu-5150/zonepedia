import { ImageResponse } from "next/og";

export const alt = "ZonePedia: BGMI Esports Wiki";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The preview card shown when a ZonePedia link is shared on WhatsApp, Instagram, X or Discord. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1d2617", color: "#f3eee2", padding: "72px 80px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 64, fontWeight: 700 }}>
          <span style={{ background: "#d94a2b", color: "#fff", padding: "0 18px", borderRadius: 8 }}>Zone</span>
          <span style={{ marginLeft: 6 }}>Pedia</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>The BGMI esports wiki</div>
          <div style={{ fontSize: 34, color: "#b9b39f", marginTop: 20 }}>BGIS · BMPS · BMSD · BMIC results, teams, players and rankings</div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {Array.from({ length: 20 }, (_, i) => <div key={i} style={{ width: 36, height: 10, background: "#d94a2b", borderRadius: 2 }} />)}
        </div>
      </div>
    ),
    size
  );
}
