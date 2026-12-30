import React from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Clock,
  FileBadge2,
  Hospital,
  MapPin,
  PackageCheck,
  Phone,
  QrCode,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { formatDate, formatINR, getBaseUrl } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";
import { QrCodeCanvas } from "@/components/qr-code-card";

export const dynamic = "force-dynamic";

export default async function PublicPharmacyHomePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle) notFound();

  const { pharmacy, licences, primaryPharmacist, stockRows, stats } = bundle;
  const isHospital = pharmacy.type === "hospital";
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  const proto = hdrs.get("x-forwarded-proto") || "http";
  const dynamicOrigin = host ? `${proto}://${host}` : undefined;
  const publicUrl = `${getBaseUrl(dynamicOrigin)}/${pharmacy.slug}`;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div
        className={`rounded-3xl p-6 sm:p-8 text-white shadow-soft ${
          isHospital
            ? "bg-gradient-to-br from-indigo-900 via-indigo-800 to-brand-900"
            : "bg-gradient-to-br from-brand-900 via-brand-800 to-emerald-700"
        }`}
      >
        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
              {isHospital
                ? "Hospital Pharmacy • PTR & PTC Price Transparency"
                : "Retail Pharmacy • Public Disclosure Portal"}
            </div>
            <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight">
              {pharmacy.name}
            </h1>
            {pharmacy.tagline && (
              <p className="mt-2 text-brand-100 text-sm sm:text-base">
                {pharmacy.tagline}
              </p>
            )}
            <div className="mt-5 grid gap-2 sm:grid-cols-2 text-sm text-white/90">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-200" />
                <span>
                  {pharmacy.address}, {pharmacy.city}, {pharmacy.state} –{" "}
                  {pharmacy.pincode}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-200" />
                <span>{pharmacy.openingHours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-brand-200" />
                <span>{pharmacy.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 shrink-0 text-brand-200" />
                <span>
                  Last stock update: <strong>{formatDate(pharmacy.lastStockUpdatedAt)}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center lg:items-end">
            <div className="rounded-2xl bg-white p-4 text-slate-900 shadow-lg text-center">
              <QrCodeCanvas value={publicUrl} size={132} />
              <div className="mt-2 text-[11px] font-bold text-slate-800">
                Scan Counter QR
              </div>
              <Link
                href={`/${pharmacy.slug}/poster`}
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline"
              >
                <QrCode className="h-3 w-3" />
                Print A4 Poster
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Key Disclosure Summary Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <FileBadge2 className="h-5 w-5" />
            </div>
            <Badge tone="green">{licences.length} Licence(s)</Badge>
          </div>
          <h2 className="mt-3 font-bold text-slate-900">Drug Licence Details</h2>
          <p className="mt-1 text-xs text-slate-500">
            Holder: {pharmacy.licenceHolderName}
          </p>
          <div className="mt-3 space-y-1.5">
            {licences.slice(0, 2).map((lic) => (
              <div
                key={lic.id}
                className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-mono text-slate-800"
              >
                <span className="font-sans font-semibold text-slate-500 mr-1.5">
                  {lic.formType.split(" (")[0]}:
                </span>
                {lic.licenceNumber}
              </div>
            ))}
          </div>
          <Link
            href={`/${pharmacy.slug}/licences`}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
          >
            View all licences <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <UserCheck className="h-5 w-5" />
            </div>
            <Badge tone="blue">Appointed</Badge>
          </div>
          <h2 className="mt-3 font-bold text-slate-900">Pharmacist on Record</h2>
          {primaryPharmacist ? (
            <div className="mt-3 flex items-center gap-3">
              {primaryPharmacist.photoUrl ? (
                <img
                  src={primaryPharmacist.photoUrl}
                  alt={primaryPharmacist.fullName}
                  className="h-14 w-14 rounded-xl border border-slate-200 object-cover bg-slate-50"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-500">
                  No Photo
                </div>
              )}
              <div className="min-w-0">
                <div className="font-bold text-slate-900 text-sm truncate">
                  {primaryPharmacist.fullName}
                </div>
                <div className="text-xs text-slate-600">
                  {primaryPharmacist.qualification} • {primaryPharmacist.designation}
                </div>
                <div className="mt-1 font-mono text-[11px] text-brand-700 font-semibold">
                  {primaryPharmacist.registrationNumber}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500">
              Pharmacist details pending update.
            </p>
          )}
          <Link
            href={`/${pharmacy.slug}/pharmacist`}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
          >
            Full pharmacist profile <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <PackageCheck className="h-5 w-5" />
            </div>
            <Badge tone="green">Weekly Stock</Badge>
          </div>
          <h2 className="mt-3 font-bold text-slate-900">Medicine Availability</h2>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50 p-2">
              <div className="text-lg font-extrabold text-emerald-800">
                {stats.availableCount}
              </div>
              <div className="text-[10px] font-medium text-emerald-700">Available</div>
            </div>
            <div className="rounded-xl bg-amber-50 p-2">
              <div className="text-lg font-extrabold text-amber-800">
                {stats.lowStockCount}
              </div>
              <div className="text-[10px] font-medium text-amber-700">Low Stock</div>
            </div>
            <div className="rounded-xl bg-red-50 p-2">
              <div className="text-lg font-extrabold text-red-700">
                {stats.unavailableCount}
              </div>
              <div className="text-[10px] font-medium text-red-700">Out</div>
            </div>
          </div>
          <Link
            href={`/${pharmacy.slug}/stock`}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
          >
            {isHospital ? "View stock & PTR/PTC prices" : "Search medicine stock"}{" "}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>
      </div>

      {/* Preview Table */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              {isHospital && <Hospital className="h-4 w-4 text-indigo-700" />}
              {isHospital
                ? "Recent Stock & Hospital Price Transparency (PTR / PTC)"
                : "Recent Public Medicine Stock"}
            </h2>
            <p className="text-xs text-slate-500">
              Showing top 6 items • Last updated {formatDate(pharmacy.lastStockUpdatedAt)}
            </p>
          </div>
          <Link
            href={`/${pharmacy.slug}/stock`}
            className="rounded-lg bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-800"
          >
            View Full Inventory ({stockRows.length})
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Brand / Medicine</th>
                <th className="px-4 py-3">Generic / Salt</th>
                <th className="px-4 py-3">Manufacturer</th>
                {isHospital && (
                  <>
                    <th className="px-4 py-3 text-right">PTR</th>
                    <th className="px-4 py-3 text-right">PTC</th>
                  </>
                )}
                <th className="px-4 py-3 text-right">MRP</th>
                <th className="px-6 py-3 text-right">Availability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockRows.slice(0, 6).map((row) => (
                <tr key={row.inventoryId} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3">
                    <div className="font-semibold text-slate-900">{row.brandName}</div>
                    <div className="text-xs text-slate-500">
                      {row.name} • {row.strength}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {row.genericName}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {row.manufacturer}
                  </td>
                  {isHospital && (
                    <>
                      <td className="px-4 py-3 text-right font-semibold text-slate-800">
                        {row.ptr != null ? formatINR(row.ptr) : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-indigo-700">
                        {row.ptc != null ? formatINR(row.ptc) : "—"}
                      </td>
                    </>
                  )}
                  <td className="px-4 py-3 text-right text-slate-700">
                    {formatINR(row.mrp)}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <Badge
                      tone={
                        row.availability === "available"
                          ? "green"
                          : row.availability === "low_stock"
                          ? "amber"
                          : "red"
                      }
                    >
                      {row.availability === "available"
                        ? "Available"
                        : row.availability === "low_stock"
                        ? "Low Stock"
                        : "Unavailable"}
                    </Badge>
                  </td>
                </tr>
              ))}
              {stockRows.length === 0 && (
                <tr>
                  <td
                    colSpan={isHospital ? 7 : 5}
                    className="px-6 py-8 text-center text-sm text-slate-500"
                  >
                    No medicine stock has been published yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
