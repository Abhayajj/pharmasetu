import { ImageResponse } from "next/og";

export const alt = "PharmaSetu — UP Pharmacy Public Website & QR Disclosure Platform";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #062b22 0%, #0f674e 55%, #128160 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 24,
              background: "rgba(255,255,255,0.14)",
              border: "2px solid rgba(255,255,255,0.28)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="62" height="62" viewBox="0 0 64 64" fill="none">
              <path
                d="M32 6L52 13.5V30.5C52 43.2 43.4 53.4 32 57.8C20.6 53.4 12 43.2 12 30.5V13.5L32 6Z"
                fill="#ffffff"
              />
              <rect x="28.5" y="17" width="7" height="21" rx="2.4" fill="#0f765b" />
              <rect x="21.5" y="24" width="21" height="7" rx="2.4" fill="#0f765b" />
              <path
                d="M21 43.5C24.4 40.2 28.1 38.7 32 38.7C35.9 38.7 39.6 40.2 43 43.5"
                stroke="#14a37f"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1 }}>
              PharmaSetu
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 600,
                color: "#a7f3d0",
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              UP Pharmacy Public Disclosure Platform
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.12, maxWidth: 960 }}>
            Public Websites, Weekly Stock &amp; Counter QR Posters for UP Pharmacies
          </div>
          <div style={{ fontSize: 26, color: "#d1fae5" }}>
            Drug Licences • Pharmacist Details • Hospital PTR / PTC Transparency • A4 PDF QR
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.22)",
            paddingTop: 22,
            fontSize: 22,
            color: "#a7f3d0",
          }}
        >
          <span>pharmasetu-puce.vercel.app</span>
          <span>No-Login Public Access • UP FSDA-Aligned</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
