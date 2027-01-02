import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 42,
          background: "linear-gradient(135deg, #14a37f 0%, #0f765b 55%, #0b4f3d 100%)",
        }}
      >
        <svg width="112" height="112" viewBox="0 0 64 64" fill="none">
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
    ),
    { ...size }
  );
}
