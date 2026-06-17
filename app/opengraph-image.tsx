import { ImageResponse } from "next/og";

export const alt = "Worst Trader Roulette by WorstTraderApp";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#09090b",
          color: "white",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          overflow: "hidden",
          padding: 64,
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            background:
              "radial-gradient(circle at 15% 15%, rgba(239,68,68,0.38), transparent 30%), radial-gradient(circle at 85% 85%, rgba(168,85,247,0.3), transparent 32%)",
            bottom: 0,
            left: 0,
            position: "absolute",
            right: 0,
            top: 0,
          }}
        />
        <div
          style={{
            alignItems: "center",
            display: "flex",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ alignItems: "center", display: "flex", gap: 20 }}>
            <div
              style={{
                alignItems: "center",
                background: "#dc2626",
                borderRadius: 24,
                display: "flex",
                fontSize: 48,
                height: 80,
                justifyContent: "center",
                width: 80,
              }}
            >
              🎰
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 36, fontWeight: 900 }}>@WorstTraderApp</div>
              <div style={{ color: "#71717a", fontSize: 22 }}>No alpha. No edge. Just vibes.</div>
            </div>
          </div>
          <div
            style={{
              border: "1px solid #ef4444",
              borderRadius: 24,
              color: "#fca5a5",
              fontSize: 24,
              fontWeight: 900,
              padding: "18px 24px",
            }}
          >
            NOT FINANCIAL ADVICE
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ color: "#f87171", fontSize: 30, fontWeight: 900 }}>
            RANDOM LEVERAGED CRYPTO TRADES
          </div>
          <div
            style={{
              fontSize: 104,
              fontWeight: 900,
              letterSpacing: 0,
              lineHeight: 0.95,
              marginTop: 20,
              maxWidth: 900,
            }}
          >
            Worst Trader Roulette
          </div>
          <div style={{ color: "#a1a1aa", fontSize: 32, marginTop: 28, maxWidth: 860 }}>
            No alpha. No edge. Just vibes.
          </div>
        </div>

        <div
          style={{
            alignItems: "center",
            color: "#f4f4f5",
            display: "flex",
            fontSize: 30,
            fontWeight: 900,
            gap: 24,
            position: "relative",
          }}
        >
          <span>NORMAL</span>
          <span style={{ color: "#71717a" }}>•</span>
          <span style={{ color: "#fdba74" }}>DEGEN</span>
          <span style={{ color: "#71717a" }}>•</span>
          <span style={{ color: "#fca5a5" }}>LIQUIDATION</span>
        </div>
      </div>
    ),
    {
      ...size,
      emoji: "twemoji",
    }
  );
}
