"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, ExternalLink, Printer } from "lucide-react";
import type { Pharmacy } from "@/lib/types";
import { Button, Card } from "@/components/ui/primitives";
import { QrCodeCanvas } from "@/components/qr-code-card";

export default function DashboardQrPage() {
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/dashboard/profile")
      .then((r) => r.json())
      .then((d) => setPharmacy(d.pharmacy));
  }, []);

  if (!pharmacy) {
    return <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />;
  }

  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const publicUrl = `${origin}/${pharmacy.slug}`;

  async function copyUrl() {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          QR Code &amp; Printable Counter Poster
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Display your pharmacy URL and permanent QR code prominently at the counter.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-5 flex flex-col items-center text-center">
          <QrCodeCanvas value={publicUrl} size={220} />
          <div className="mt-4 w-full">
            <div className="text-xs font-medium text-slate-500 mb-1.5">
              Permanent Public URL
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 truncate">
                {publicUrl}
              </div>
              <Button size="sm" variant="outline" onClick={copyUrl}>
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
            <a
              href={`/api/public/pharmacies/${pharmacy.slug}/qr?format=png`}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              QR PNG
            </a>
            <a
              href={`/api/public/pharmacies/${pharmacy.slug}/qr?format=svg`}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              QR SVG
            </a>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-7 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              A4 Counter Display Poster
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              PharmaSetu automatically generates a print-ready A4 counter poster
              containing:
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700 list-disc pl-5">
              <li>Pharmacy name, logo monogram, and licensed premises address</li>
              <li>High-resolution permanent QR code</li>
              <li>Full public URL prominently printed</li>
              <li>Drug licence holder &amp; licence numbers</li>
              <li>Appointed pharmacist name &amp; registration number</li>
              <li>“Scan to view pharmacy information” customer instruction</li>
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 pt-4 border-t border-slate-100">
            <a
              href={`/api/public/pharmacies/${pharmacy.slug}/poster-pdf`}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white hover:bg-brand-800 shadow-sm"
            >
              <Download className="h-4 w-4" />
              Download A4 PDF Poster
            </a>
            <Link
              href={`/${pharmacy.slug}/poster`}
              target="_blank"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4" />
              Open Print View
            </Link>
            <Link
              href={`/${pharmacy.slug}`}
              target="_blank"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <ExternalLink className="h-4 w-4" />
              Visit Live Site
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
