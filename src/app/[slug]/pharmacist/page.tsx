import React from "react";
import { notFound } from "next/navigation";
import { Award, CheckCircle2, ShieldCheck, UserCheck } from "lucide-react";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { formatDate } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function PublicPharmacistPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle) notFound();

  const { pharmacy, pharmacists } = bundle;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pharmacist Details</h1>
        <p className="mt-1 text-sm text-slate-600">
          Appointed registered pharmacist(s) for {pharmacy.name}. Original registration
          certificates are held privately for verification only.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {pharmacists.map((ph) => (
          <Card key={ph.id} className="overflow-hidden">
            <div className="p-6 flex flex-col sm:flex-row gap-6 items-start">
              {ph.photoUrl ? (
                <img
                  src={ph.photoUrl}
                  alt={ph.fullName}
                  className="h-36 w-36 rounded-2xl border border-slate-200 bg-slate-50 object-cover shrink-0 shadow-sm"
                />
              ) : (
                <div className="flex h-36 w-36 shrink-0 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center p-3">
                  <UserCheck className="h-8 w-8 text-slate-400" />
                  <span className="mt-2 text-[11px] font-medium text-slate-500">
                    Photo awaiting consent / upload
                  </span>
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="green">Appointed Pharmacist</Badge>
                  {ph.verificationStatus === "verified_internal" && (
                    <Badge tone="blue">
                      <ShieldCheck className="h-3 w-3" /> Internally Reviewed
                    </Badge>
                  )}
                </div>
                <h2 className="mt-2.5 text-2xl font-bold text-slate-900">
                  {ph.fullName}
                </h2>
                <p className="text-sm font-medium text-slate-600">{ph.designation}</p>

                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-brand-50 px-3.5 py-2 border border-brand-100">
                    <span className="text-xs font-medium text-brand-800">
                      Registration No.
                    </span>
                    <span className="font-mono font-bold text-brand-900">
                      {ph.registrationNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Award className="h-3.5 w-3.5" /> Qualification
                    </span>
                    <span className="font-semibold text-slate-900">
                      {ph.qualification}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="text-slate-500">Pharmacy Council</span>
                    <span className="font-medium text-slate-800 text-right">
                      {ph.councilName}
                    </span>
                  </div>
                  {ph.photoConsentGiven && (
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 px-1 pt-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        Photo published with consent
                        {ph.photoConsentDate
                          ? ` (${formatDate(ph.photoConsentDate)})`
                          : ""}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
        {pharmacists.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-500 md:col-span-2">
            Appointed pharmacist information has not been published yet.
          </Card>
        )}
      </div>
    </div>
  );
}
