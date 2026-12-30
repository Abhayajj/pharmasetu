import React from "react";
import { notFound } from "next/navigation";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function PublicContactPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle) notFound();

  const { pharmacy } = bundle;
  const mapsUrl =
    pharmacy.mapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(
      `${pharmacy.address}, ${pharmacy.city}, ${pharmacy.state} ${pharmacy.pincode}`
    )}`;
  const waNumber = (pharmacy.whatsapp || pharmacy.phone).replace(/\D/g, "");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Contact Information</h1>
        <p className="mt-1 text-sm text-slate-600">
          Reach {pharmacy.name} directly at their licensed premises in {pharmacy.city}.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">
                Licensed Premises Address
              </div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {pharmacy.address}
              </div>
              <div className="text-sm text-slate-600">
                {pharmacy.city}, {pharmacy.district}, {pharmacy.state} –{" "}
                {pharmacy.pincode}
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
              >
                Open in Google Maps <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Phone Number</div>
              <a
                href={`tel:${pharmacy.phone}`}
                className="mt-0.5 font-semibold text-slate-900 hover:text-brand-700"
              >
                {pharmacy.phone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Business Hours</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {pharmacy.openingHours}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Email Address</div>
              <a
                href={`mailto:${pharmacy.email}`}
                className="mt-0.5 font-semibold text-slate-900 hover:text-brand-700"
              >
                {pharmacy.email}
              </a>
            </div>
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between bg-gradient-to-br from-brand-50 to-white">
          <div>
            {pharmacy.shopPhotoUrl && (
              <img
                src={pharmacy.shopPhotoUrl}
                alt={pharmacy.name}
                className="mb-4 h-44 w-full rounded-2xl border border-slate-200 object-cover shadow-sm"
              />
            )}
            <h2 className="text-lg font-bold text-slate-900">Quick Enquiries</h2>
            <p className="mt-1 text-sm text-slate-600">
              Check store timings or medicine availability directly via WhatsApp or phone.
            </p>
            <div className="mt-6 space-y-3">
              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                  `Hello ${pharmacy.name}, I saw your public website on PharmaSetu and have a medicine enquiry.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <MapPin className="h-4 w-4 text-brand-700" />
                Get Directions
              </a>
            </div>
          </div>
          <p className="mt-6 rounded-xl bg-white border border-slate-200 p-3 text-xs text-slate-500">
            Note: Online ordering and medicine delivery are not enabled on this public
            information website. Visit the counter with a valid prescription where
            required.
          </p>
        </Card>
      </div>
    </div>
  );
}
