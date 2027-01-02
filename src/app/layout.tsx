import type { Metadata } from "next";
import "./globals.css";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
  "https://pharmasetu-puce.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: "PharmaSetu — UP Pharmacy Public Website & Compliance Platform",
  description:
    "Multi-tenant SaaS platform enabling Uttar Pradesh retail and hospital pharmacies to publish UP FSDA-aligned public websites, pharmacist disclosures, weekly medicine stock, QR counter posters, and optional PTR/PTC transparency.",
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
    ],
    shortcut: "/logo.svg",
  },
  openGraph: {
    title: "PharmaSetu — UP Pharmacy Public Website & QR Platform",
    description:
      "Public no-login websites, drug licences, pharmacist details, weekly stock, hospital PTR/PTC pricing, and printable A4 QR counter posters for UP pharmacies.",
    url: appUrl,
    siteName: "PharmaSetu",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PharmaSetu — UP Pharmacy Public Website & QR Platform",
    description:
      "Public websites, weekly stock disclosures, hospital PTR/PTC pricing, and printable A4 QR posters for Uttar Pradesh pharmacies.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans min-h-screen">{children}</body>
    </html>
  );
}
