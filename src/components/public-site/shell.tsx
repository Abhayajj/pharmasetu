"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  FileBadge2,
  Home,
  Hospital,
  Languages,
  MapPin,
  PackageSearch,
  Phone,
  QrCode,
  ShieldCheck,
  Store,
  UserCheck,
} from "lucide-react";
import type { Pharmacy } from "@/lib/types";
import { cn, getInitials } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";

const LABELS = {
  en: {
    home: "Home",
    licences: "Licences",
    pharmacist: "Pharmacist",
    stock: "Medicine Stock",
    stockHospital: "Stock & PTR/PTC",
    history: "Update History",
    contact: "Contact",
    poster: "QR Poster",
    hospitalBadge: "Hospital Pharmacy",
    retailBadge: "Retail Pharmacy",
    reviewed: "Internally Reviewed",
    footerPortal: "Public information portal (no login required).",
    footerDisclaimer:
      "Note: This public information website does not authorise online medicine sales or delivery. Platform review badges are internal checks, not government certification.",
    posterBtn: "Counter QR Poster",
  },
  hi: {
    home: "मुख्य पृष्ठ",
    licences: "लाइसेंस",
    pharmacist: "फार्मासिस्ट",
    stock: "दवा स्टॉक",
    stockHospital: "स्टॉक व PTR/PTC",
    history: "अपडेट इतिहास",
    contact: "संपर्क",
    poster: "QR पोस्टर",
    hospitalBadge: "अस्पताल फार्मेसी",
    retailBadge: "खुदरा फार्मेसी",
    reviewed: "आंतरिक समीक्षा पूर्ण",
    footerPortal: "सार्वजनिक सूचना पोर्टल (लॉगिन आवश्यक नहीं)।",
    footerDisclaimer:
      "नोट: यह सार्वजनिक सूचना वेबसाइट ऑनलाइन दवा बिक्री या डिलीवरी को अधिकृत नहीं करती। प्लेटफ़ॉर्म समीक्षा बैज आंतरिक जांच हैं, सरकारी प्रमाणन नहीं।",
    posterBtn: "काउंटर QR पोस्टर",
  },
};

export function PublicSiteShell({
  pharmacy,
  children,
}: {
  pharmacy: Pharmacy;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const base = `/${pharmacy.slug}`;
  const isHospital = pharmacy.type === "hospital";
  const [lang, setLang] = useState<"en" | "hi">("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ps_lang");
      if (saved === "hi" || saved === "en") setLang(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleLang() {
    const next = lang === "en" ? "hi" : "en";
    setLang(next);
    try {
      window.localStorage.setItem("ps_lang", next);
    } catch {
      // ignore
    }
  }

  const t = LABELS[lang];

  const navItems = [
    { label: t.home, href: base, icon: Home, exact: true },
    { label: t.licences, href: `${base}/licences`, icon: FileBadge2 },
    { label: t.pharmacist, href: `${base}/pharmacist`, icon: UserCheck },
    {
      label: isHospital ? t.stockHospital : t.stock,
      href: `${base}/stock`,
      icon: PackageSearch,
    },
    { label: t.history, href: `${base}/history`, icon: Clock },
    { label: t.contact, href: `${base}/contact`, icon: Phone },
    { label: t.poster, href: `${base}/poster`, icon: QrCode },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Store Header */}
      <header className="no-print border-b border-slate-200 bg-white sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <Link href={base} className="flex items-center gap-3">
              {pharmacy.logoUrl ? (
                <img
                  src={pharmacy.logoUrl}
                  alt={pharmacy.name}
                  className="h-11 w-11 rounded-xl border border-slate-200 object-cover bg-white"
                />
              ) : (
                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl font-bold text-white shadow-sm",
                    isHospital
                      ? "bg-gradient-to-br from-indigo-600 to-indigo-800"
                      : "bg-gradient-to-br from-brand-600 to-brand-800"
                  )}
                >
                  {getInitials(pharmacy.name)}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold tracking-tight text-slate-900">
                    {pharmacy.name}
                  </span>
                  <Badge tone={isHospital ? "purple" : "green"}>
                    {isHospital ? (
                      <>
                        <Hospital className="h-3 w-3" /> {t.hospitalBadge}
                      </>
                    ) : (
                      <>
                        <Store className="h-3 w-3" /> {t.retailBadge}
                      </>
                    )}
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="h-3 w-3" />
                  <span>
                    {pharmacy.city}, {pharmacy.state} – {pharmacy.pincode}
                  </span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              {pharmacy.verificationStatus === "verified_internal" && (
                <span
                  title="Internal PharmaSetu record review — not government certification"
                  className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-medium text-emerald-800"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t.reviewed}
                </span>
              )}
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-[11px] font-bold text-brand-800 hover:bg-brand-100 transition-colors"
                title="Switch English / Hindi navigation"
              >
                <Languages className="h-3.5 w-3.5" />
                {lang === "en" ? "हिन्दी" : "English"}
              </button>
              <Link
                href="/"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
              >
                PharmaSetu
              </Link>
            </div>
          </div>

          {/* 6-Page Navigation Tabs */}
          <nav className="flex gap-1 overflow-x-auto pb-2 -mx-1 px-1">
            {navItems.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors",
                    active
                      ? isHospital
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-brand-700 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6">
        {children}
      </main>

      {/* Public Footer */}
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="font-semibold text-slate-700">{pharmacy.name}</span> —{" "}
            {t.footerPortal}
            <span className="block mt-1">{t.footerDisclaimer}</span>
            <span className="mt-1.5 flex flex-wrap gap-3 text-[11px]">
              <Link href="/terms" className="hover:text-brand-700">Terms</Link>
              <Link href="/privacy" className="hover:text-brand-700">Privacy</Link>
              <Link href="/disclaimer" className="hover:text-brand-700">Disclaimer</Link>
              <Link href="/contact" className="hover:text-brand-700">Report / Grievance</Link>
            </span>
          </div>
          <Link
            href={`${base}/poster`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
          >
            <QrCode className="h-3.5 w-3.5" />
            {t.posterBtn}
          </Link>
        </div>
      </footer>
    </div>
  );
}
