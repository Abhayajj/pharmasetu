import React from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { formatDate, getBaseUrl, getInitials } from "@/lib/utils";
import { QrCodeCanvas } from "@/components/qr-code-card";
import { PosterActionBar } from "@/components/public-site/poster-actions";

export const dynamic = "force-dynamic";

export default async function PublicPosterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle) notFound();

  const { pharmacy, licences, primaryPharmacist } = bundle;
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  const proto = hdrs.get("x-forwarded-proto") || "http";
  const dynamicOrigin = host ? `${proto}://${host}` : undefined;
  const publicUrl = `${getBaseUrl(dynamicOrigin)}/${pharmacy.slug}`;
  const isHospital = pharmacy.type === "hospital";

  return (
    <div>
      <PosterActionBar slug={pharmacy.slug} />

      <div className="print-only-poster mx-auto max-w-[680px] rounded-3xl border-4 border-brand-800 bg-white shadow-soft overflow-hidden">
        {/* Top Banner */}
        <div
          className={`px-8 py-8 text-center text-white ${
            isHospital
              ? "bg-gradient-to-br from-indigo-900 to-brand-800"
              : "bg-gradient-to-br from-brand-900 to-brand-700"
          }`}
        >
          {pharmacy.logoUrl ? (
            <img
              src={pharmacy.logoUrl}
              alt={pharmacy.name}
              className="mx-auto mb-3 h-16 w-16 rounded-2xl bg-white object-cover shadow p-1"
            />
          ) : (
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-2xl font-extrabold text-brand-800 shadow">
              {getInitials(pharmacy.name)}
            </div>
          )}
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-200">
            {isHospital
              ? "Hospital Pharmacy Public Information"
              : "Retail Pharmacy Public Information"}
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">
            {pharmacy.name}
          </h1>
          <p className="mt-2 text-sm text-white/90">
            {pharmacy.address}, {pharmacy.city}, {pharmacy.state} – {pharmacy.pincode}
          </p>
        </div>

        {/* Body */}
        <div className="px-8 py-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 border border-brand-200 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-800">
            <ShieldCheck className="h-4 w-4" />
            Scan to view pharmacy information
          </div>

          <div className="mt-6 flex justify-center">
            <div className="rounded-3xl border-2 border-brand-600 bg-brand-50/60 p-5">
              <QrCodeCanvas value={publicUrl} size={250} />
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3 font-mono text-sm sm:text-base font-bold text-slate-900 break-all">
            {publicUrl}
          </div>

          {/* Info Grid */}
          <div className="mt-6 rounded-2xl border border-slate-200 p-5 text-left text-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-2.5">
              <span className="font-semibold text-slate-500">Licence Holder</span>
              <span className="font-bold text-slate-900">
                {pharmacy.licenceHolderName}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-2.5">
              <span className="font-semibold text-slate-500">Drug Licence No.</span>
              <span className="font-mono font-bold text-brand-800 sm:text-right">
                {licences.map((l) => l.licenceNumber).join(" • ") || "Update Pending"}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-2.5">
              <span className="font-semibold text-slate-500">Appointed Pharmacist</span>
              <span className="font-bold text-slate-900 sm:text-right">
                {primaryPharmacist
                  ? `${primaryPharmacist.fullName} (${primaryPharmacist.registrationNumber})`
                  : "Update Pending"}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span className="font-semibold text-slate-500">Last Stock Updated</span>
              <span className="font-bold text-slate-900">
                {formatDate(pharmacy.lastStockUpdatedAt)}
              </span>
            </div>
          </div>

          <div className="mt-6 text-xs text-slate-500">
            <p className="font-semibold text-brand-800">
              {isHospital
                ? "Includes Drug Licences • Pharmacist Details • Weekly Stock • PTR & PTC Prices"
                : "Includes Drug Licences • Pharmacist Details • Weekly Medicine Stock"}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Powered by PharmaSetu • Public information portal only (not an online
              pharmacy licence or government certification).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
