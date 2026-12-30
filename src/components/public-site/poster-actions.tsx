"use client";

import React from "react";
import { Download, Printer, QrCode } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function PosterActionBar({ slug }: { slug: string }) {
  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card mb-6">
      <div>
        <div className="font-bold text-slate-900 text-sm">
          Printable Counter Display Poster (A4)
        </div>
        <div className="text-xs text-slate-500">
          Display prominently at your pharmacy counter so customers can scan and view
          your public website.
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Poster
        </Button>
        <a
          href={`/api/public/pharmacies/${slug}/qr?format=png`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <QrCode className="h-3.5 w-3.5" />
          QR PNG
        </a>
        <a
          href={`/api/public/pharmacies/${slug}/poster-pdf`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800"
        >
          <Download className="h-3.5 w-3.5" />
          Download A4 PDF
        </a>
      </div>
    </div>
  );
}
