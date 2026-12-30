import Link from "next/link";
import { headers } from "next/headers";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  Hospital,
  MapPin,
  QrCode,
  Scale,
  ShieldCheck,
  Store,
  UserCheck,
  XCircle,
} from "lucide-react";
import { loadStore } from "@/lib/store";
import {
  LEGAL_FRAMEWORK,
  OFFICIAL_SOURCES,
  PLAN_CATALOG,
} from "@/lib/constants";
import { formatDate, formatINR, getPharmacyDisplayUrl } from "@/lib/utils";
import { BrandLogo } from "@/components/brand-logo";
import { Badge, Card } from "@/components/ui/primitives";
import { QrCodeCanvas } from "@/components/qr-code-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await loadStore();
  const activePharmacies = db.pharmacies.filter((p) => p.status === "active");
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  const proto = hdrs.get("x-forwarded-proto") || "http";
  const dynamicOrigin = host ? `${proto}://${host}` : undefined;
  const heroDemoUrl = getPharmacyDisplayUrl("gupta-medical", dynamicOrigin);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <BrandLogo />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#requirements" className="hover:text-brand-700 transition-colors">
              UP FSDA Checklist
            </a>
            <a href="#demo-sites" className="hover:text-brand-700 transition-colors">
              Live Demo Sites
            </a>
            <a href="#pricing" className="hover:text-brand-700 transition-colors">
              Pricing
            </a>
            <a href="#sources" className="hover:text-brand-700 transition-colors">
              Legal &amp; Sources
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-800 transition-colors"
            >
              Launch Your Site
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-brand-50/70 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Built for UP FSDA Directions (Oct–Nov 2026)
              </div>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                Public Websites &amp; QR Disclosure for{" "}
                <span className="text-brand-700">UP Pharmacies</span>
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
                One multi-tenant platform helping retail medical stores and hospital
                pharmacies across Uttar Pradesh publish drug licence details, appointed
                pharmacist photos, weekly medicine stock, permanent QR counter posters,
                and optional PTR/PTC price transparency — zero login required for customers.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-700 px-6 text-base font-semibold text-white shadow-sm hover:bg-brand-800 transition-colors"
                >
                  Register Your Pharmacy
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/gupta-medical"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-base font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  <Store className="h-4 w-4 text-brand-700" />
                  Retail Demo
                </Link>
                <Link
                  href="/awadh-hospital-pharmacy"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 text-base font-semibold text-indigo-800 hover:bg-indigo-100 transition-colors"
                >
                  <Hospital className="h-4 w-4" />
                  Hospital PTR/PTC Demo
                </Link>
              </div>

              <div className="mt-8 grid max-w-xl grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                <div>
                  <div className="text-2xl font-bold text-slate-900">11+</div>
                  <div className="text-xs font-medium text-slate-500">
                    Retail Disclosures Covered
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">PTR / PTC</div>
                  <div className="text-xs font-medium text-slate-500">
                    Hospital-Only Module
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">A4 PDF</div>
                  <div className="text-xs font-medium text-slate-500">
                    Auto QR Counter Poster
                  </div>
                </div>
              </div>
            </div>

            {/* Right Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 font-bold text-white">
                      GM
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">Gupta Medical Store</div>
                      <div className="text-xs text-slate-500">
                        pharmasetu.in/gupta-medical
                      </div>
                    </div>
                  </div>
                  <Badge tone="green">Public • No Login</Badge>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="text-slate-500">Drug Licence</div>
                    <div className="mt-1 font-semibold text-slate-900">
                      Form 20 &amp; Form 21
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="text-slate-500">Pharmacist</div>
                    <div className="mt-1 font-semibold text-slate-900">
                      Priya Srivastava
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-4 rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
                  <QrCodeCanvas value={heroDemoUrl} size={96} />
                  <div>
                    <div className="text-sm font-bold text-brand-900">
                      Permanent Counter QR
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-brand-800/80">
                      Customers scan at your counter to view licences, pharmacist photo,
                      and weekly stock instantly.
                    </p>
                    <Link
                      href="/gupta-medical/poster"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                    >
                      View Printable Poster
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" />
                    Weekly stock updates tracked
                  </span>
                  <Link
                    href="/dashboard"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    Open Owner Demo →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Retail vs Hospital Comparison */}
      <section id="requirements" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <Badge tone="green">UP FSDA Alignment</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Exact Disclosure Separation: Retail vs. Hospital Pharmacies
          </h2>
          <p className="mt-3 text-slate-600">
            Based on the UP Government press release dated 24 November 2026 confirming
            1 October 2026 FSDA directions, PharmaSetu keeps standalone retail stores clean
            and enables PTR/PTC pricing only for hospital/in-patient pharmacies.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card className="p-7 border-brand-200/80">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Every Retail Pharmacy (11 Core Items)
                </h3>
                <p className="text-xs text-slate-500">
                  Mandatory public access — no admin login required
                </p>
              </div>
            </div>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2 text-sm text-slate-700">
              {[
                "Pharmacy Name",
                "Drug Licence Number(s)",
                "Licence Holder Name",
                "Licensed Premises Address",
                "Pharmacist Full Name",
                "State Council Reg. Number",
                "Pharmacist Photo (w/ Consent)",
                "Weekly Medicine Stock Details",
                "Regular Website Updates",
                "Counter URL Display",
                "Customer QR Code Access",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <strong>Important:</strong> PTR &amp; PTC fields are{" "}
              <em>not automatically imposed</em> on ordinary standalone retail stores.
            </p>
          </Card>

          <Card className="p-7 border-indigo-200/80 bg-gradient-to-br from-indigo-50/40 to-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                <Hospital className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Hospital / In-Patient Pharmacies
                </h3>
                <p className="text-xs text-slate-500">
                  Additional price transparency module enabled automatically
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-3 text-sm">
              {[
                ["Medicine Manufacturer", "Company manufacturing the medicine"],
                ["Brand Name", "Commercial name sold at counter"],
                ["Generic Name", "Generic composition / salt"],
                ["PTR (Price to Retailer)", "Actual procurement / purchase price"],
                ["PTC (Price to Consumer)", "Price charged to admitted patient"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-start justify-between gap-4 rounded-xl bg-white p-3 border border-indigo-100"
                >
                  <span className="font-semibold text-indigo-950">{k}</span>
                  <span className="text-right text-xs text-slate-600">{v}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* Live Demo Directory */}
      <section
        id="demo-sites"
        className="border-y border-slate-200 bg-slate-50/70 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge tone="blue">Live Multi-Tenant Directory</Badge>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                Explore Registered Lucknow Pilot Pharmacies
              </h2>
              <p className="mt-2 text-slate-600">
                Each pharmacy gets its own isolated public site at{" "}
                <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-sm font-mono">
                  /[slug]
                </code>
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
            >
              Try Owner / Super Admin Dashboards →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activePharmacies.map((pharmacy) => {
              const licences = db.licences.filter((l) => l.pharmacyId === pharmacy.id);
              const invCount = db.inventory.filter(
                (i) => i.pharmacyId === pharmacy.id
              ).length;
              const isHospital = pharmacy.type === "hospital";
              return (
                <Card
                  key={pharmacy.id}
                  className="flex flex-col justify-between p-6 hover:border-brand-300 hover:shadow-soft transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Badge tone={isHospital ? "purple" : "green"}>
                        {isHospital ? "Hospital • PTR/PTC" : "Retail Pharmacy"}
                      </Badge>
                      <span className="text-xs font-medium text-slate-500">
                        {invCount} items
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl font-bold text-slate-900">
                      {pharmacy.name}
                    </h3>
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>
                        {pharmacy.address}, {pharmacy.city}
                      </span>
                    </p>
                    <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                      <div>
                        <span className="font-semibold text-slate-800">Licences:</span>{" "}
                        {licences.map((l) => l.licenceNumber).join(", ") || "Pending"}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">
                          Last Stock Update:
                        </span>{" "}
                        {formatDate(pharmacy.lastStockUpdatedAt)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center gap-2 pt-4 border-t border-slate-100">
                    <Link
                      href={`/${pharmacy.slug}`}
                      className="flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800 transition-colors"
                    >
                      Open Public Site
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/${pharmacy.slug}/poster`}
                      className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      Poster
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Features Grid */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Everything Needed to Run Hundreds of Pharmacy Websites
          </h2>
          <p className="mt-3 text-slate-600">
            Three connected portals in one SaaS platform: Public Website, Pharmacy Owner
            Dashboard, and Super Admin Panel.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: FileSpreadsheet,
              title: "Excel / CSV Stock Upload",
              desc: "Import weekly distributor inventory sheets directly in .xlsx or .csv format and auto-publish updates.",
            },
            {
              icon: QrCode,
              title: "Permanent QR & A4 Counter Poster",
              desc: "One-click printable poster and downloadable PDF with pharmacy name, licence numbers, URL, and scannable QR.",
            },
            {
              icon: FileCheck2,
              title: "Website Readiness Checklist",
              desc: "Interactive completeness score highlights missing licences, pharmacist consent photos, or overdue weekly stock.",
            },
            {
              icon: UserCheck,
              title: "Consent-Aware Pharmacist Profile",
              desc: "Photos publish only after explicit consent is recorded; raw registration certificates remain strictly private.",
            },
            {
              icon: Clock,
              title: "Weekly Stock Update History",
              desc: "Immutable timestamped publication log documenting every weekly refresh for complete operational traceability.",
            },
            {
              icon: Building2,
              title: "Super Admin Fleet Control",
              desc: "Review pharmacy registrations, monitor overdue stock updates, send reminders, and track SaaS subscriptions.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing Plans */}
      <section
        id="pricing"
        className="border-t border-slate-200 bg-slate-50/70 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <Badge tone="amber">Proposed Commercial Pricing</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              Simple Monthly Plans for Medical Stores
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Note: These are proposed commercial SaaS fees, not government-prescribed
              fees. One-time website setup fee: ₹999 (optional custom domain billed
              separately).
            </p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {(["basic", "professional", "premium"] as const).map((tier) => {
              const plan = PLAN_CATALOG[tier];
              const featured = tier === "professional";
              return (
                <Card
                  key={tier}
                  className={`flex flex-col p-7 ${
                    featured ? "border-2 border-brand-600 shadow-soft relative" : ""
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3 right-6 rounded-full bg-brand-700 px-3 py-0.5 text-xs font-semibold text-white">
                      Most Popular
                    </span>
                  )}
                  <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">{plan.tagline}</p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900">
                      {formatINR(plan.priceINR)}
                    </span>
                    <span className="text-sm text-slate-500">/month</span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                    {plan.features.map((f) => (
                      <li key={f.label} className="flex items-center gap-2">
                        {f.included ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-slate-300" />
                        )}
                        <span className={f.included ? "text-slate-700" : "text-slate-400"}>
                          {f.label}
                          {f.note ? (
                            <span className="ml-1.5 text-xs text-brand-700 font-medium">
                              ({f.note})
                            </span>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/register?plan=${tier}`}
                    className={`mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                      featured
                        ? "bg-brand-700 text-white hover:bg-brand-800"
                        : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    Start with {plan.name}
                  </Link>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Legal Framework & Official Sources */}
      <section id="sources" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
              <Scale className="h-4 w-4" />
              Regulatory Context
            </div>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Legal Framework Awareness
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              PharmaSetu provides software tooling only; pharmacies remain responsible for
              document accuracy and compliance with applicable laws. A public information
              website does not itself authorise online medicine sales.
            </p>
            <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {LEGAL_FRAMEWORK.map((item) => (
                <div
                  key={item.law}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-3 text-sm"
                >
                  <span className="font-semibold text-slate-900">{item.law}</span>
                  <span className="text-xs text-slate-500">{item.relevance}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
              <ShieldCheck className="h-4 w-4" />
              Verification Sources
            </div>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Official Government References
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Always confirm the exact stock-disclosure format and signed copy of the
              1 October 2026 order with your district Drug Inspector.
            </p>
            <div className="mt-5 space-y-3">
              {OFFICIAL_SOURCES.map((src) => (
                <a
                  key={src.title}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-brand-300 hover:bg-brand-50/30 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-slate-900 text-sm">
                      {src.title}
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-brand-700" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {src.description}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-950 text-slate-400">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <BrandLogo light />
            <div className="flex flex-wrap gap-6 text-sm">
              <Link href="/gupta-medical" className="hover:text-white">
                Gupta Medical Demo
              </Link>
              <Link href="/awadh-hospital-pharmacy" className="hover:text-white">
                Hospital PTR/PTC Demo
              </Link>
              <Link href="/terms" className="hover:text-white">
                Terms
              </Link>
              <Link href="/privacy" className="hover:text-white">
                Privacy
              </Link>
              <Link href="/refund-policy" className="hover:text-white">
                Refund Policy
              </Link>
              <Link href="/disclaimer" className="hover:text-white">
                Disclaimer
              </Link>
              <Link href="/contact" className="hover:text-white">
                Contact &amp; Grievance
              </Link>
            </div>
          </div>
          <p className="mt-6 border-t border-slate-800 pt-6 text-xs leading-relaxed text-slate-500">
            Disclaimer: PharmaSetu is a private SaaS platform. Internal platform review
            badges are not government certification or approval by UP FSDA. Public
            information websites do not authorise online medicine sales or delivery.
          </p>
        </div>
      </footer>
    </div>
  );
}
