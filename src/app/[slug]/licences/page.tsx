import React from "react";
import { notFound } from "next/navigation";
import { Calendar, FileBadge2, MapPin, ShieldCheck, User } from "lucide-react";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { formatDate } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function PublicLicencesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle) notFound();

  const { pharmacy, licences } = bundle;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Pharmacy Licence Information
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Published drug licence details for {pharmacy.name}. Sensitive original
          document scans are stored privately and never exposed publicly.
        </p>
      </div>

      <Card className="p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div>
            <div className="text-xs font-medium text-slate-500">Pharmacy Name</div>
            <div className="mt-1 font-bold text-slate-900">{pharmacy.name}</div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Licence Holder</div>
            <div className="mt-1 font-bold text-slate-900 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-slate-400" />
              {pharmacy.licenceHolderName}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Licence Type</div>
            <div className="mt-1">
              <Badge tone={pharmacy.type === "hospital" ? "purple" : "green"}>
                {pharmacy.type === "hospital" ? "Hospital Pharmacy" : "Retail"}
              </Badge>
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Licensed Address</div>
            <div className="mt-1 text-slate-800 flex items-start gap-1.5">
              <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-400" />
              <span>
                {pharmacy.address}, {pharmacy.city} – {pharmacy.pincode}
              </span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        {licences.map((lic) => (
          <Card key={lic.id} className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <FileBadge2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">{lic.formType}</h2>
                  <p className="font-mono text-sm font-semibold text-brand-700 mt-0.5">
                    {lic.licenceNumber}
                  </p>
                </div>
              </div>
              <Badge
                tone={
                  lic.status === "active"
                    ? "green"
                    : lic.status === "expiring_soon"
                    ? "amber"
                    : lic.status === "expired"
                    ? "red"
                    : "blue"
                }
              >
                {lic.status.replace(/_/g, " ")}
              </Badge>
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-500">Holder Name</span>
                <span className="font-semibold text-slate-900">{lic.holderName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Licensed Premises</span>
                <span className="font-medium text-slate-800 text-right max-w-[65%]">
                  {lic.licensedAddress}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Validity
                </span>
                <span className="font-semibold text-slate-900">
                  {formatDate(lic.issuedDate)} – {formatDate(lic.validUntil)}
                </span>
              </div>
            </div>

            {lic.verificationStatus === "verified_internal" && (
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Internal PharmaSetu review completed (not government certification)
              </div>
            )}
          </Card>
        ))}
        {licences.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-500 md:col-span-2">
            No drug licence records published yet.
          </Card>
        )}
      </div>
    </div>
  );
}
