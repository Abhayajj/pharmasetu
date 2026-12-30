import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PharmaSetu — UP Pharmacy Public Website & Compliance Platform",
  description:
    "Multi-tenant SaaS platform enabling Uttar Pradesh retail and hospital pharmacies to publish UP FSDA-aligned public websites, pharmacist disclosures, weekly medicine stock, QR counter posters, and optional PTR/PTC transparency.",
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
