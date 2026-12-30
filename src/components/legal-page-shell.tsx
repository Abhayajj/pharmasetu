import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/business";
import { BrandLogo } from "@/components/brand-logo";

export function LegalPageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <BrandLogo size="sm" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card">
          <div className="border-b border-slate-200 pb-6 mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
            <p className="mt-2 text-xs text-slate-500">
              Last updated: {BUSINESS_CONFIG.lastPolicyUpdate} • Operator:{" "}
              {BUSINESS_CONFIG.legalOwnerName} ({BUSINESS_CONFIG.entityType})
            </p>
          </div>
          <div className="space-y-6 text-sm leading-relaxed text-slate-700 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:mt-6 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_a]:text-brand-700 [&_a:hover]:underline">
            {children}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            © {new Date().getFullYear()} {BUSINESS_CONFIG.brandName} ({BUSINESS_CONFIG.legalOwnerName})
          </span>
          <div className="flex flex-wrap gap-4">
            <Link href="/terms" className="hover:text-brand-700">Terms</Link>
            <Link href="/privacy" className="hover:text-brand-700">Privacy</Link>
            <Link href="/refund-policy" className="hover:text-brand-700">Refund Policy</Link>
            <Link href="/disclaimer" className="hover:text-brand-700">Disclaimer</Link>
            <Link href="/contact" className="hover:text-brand-700">Contact &amp; Grievance</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
