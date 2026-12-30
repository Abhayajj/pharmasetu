"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Hospital,
  ShieldCheck,
  Store,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import {
  Button,
  Card,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import {
  LICENCE_FORM_OPTIONS,
  PLAN_CATALOG,
  UP_DISTRICTS,
} from "@/lib/constants";
import { formatINR, slugify } from "@/lib/utils";
import type { PlanTier } from "@/lib/types";

function RegisterWizard() {
  const router = useRouter();
  const params = useSearchParams();
  const initialPlan = (params.get("plan") as PlanTier) || "professional";

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    ownerName: "",
    email: "",
    password: "",
    pharmacyName: "",
    slug: "",
    pharmacyType: "retail" as "retail" | "hospital",
    address: "",
    city: "Lucknow",
    district: "Lucknow",
    pincode: "226001",
    phone: "",
    licenceHolderName: "",
    licenceFormType: LICENCE_FORM_OPTIONS[0],
    licenceNumber: "",
    licenceValidUntil: "2029-03-31",
    pharmacistName: "",
    pharmacistRegNo: "",
    pharmacistQualification: "B.Pharm",
    pharmacistDesignation: "Registered Pharmacist",
    pharmacistPhotoConsent: false,
    acceptTermsPrivacy: false,
    acceptAccuracyDeclaration: false,
    acceptNoOnlineSales: false,
    plan: ["basic", "professional", "premium"].includes(initialPlan)
      ? initialPlan
      : ("professional" as PlanTier),
  });

  const update = (patch: Partial<typeof form>) =>
    setForm((prev) => ({ ...prev, ...patch }));

  async function handleSubmit() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while creating pharmacy website.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <Link href="/">
            <BrandLogo />
          </Link>
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-brand-700">
            Already registered? Sign in →
          </Link>
        </div>

        <Card className="p-6 sm:p-8 shadow-soft">
          {/* Progress Steps */}
          <div className="mb-8 flex items-center gap-2 sm:gap-4">
            {[
              [1, "Store & Account"],
              [2, "Licence & Address"],
              [3, "Pharmacist & Plan"],
            ].map(([num, label]) => {
              const active = step === num;
              const done = step > Number(num);
              return (
                <div key={num} className="flex flex-1 items-center gap-2">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      done
                        ? "bg-brand-700 text-white"
                        : active
                        ? "bg-brand-100 text-brand-800 ring-2 ring-brand-600"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : num}
                  </div>
                  <span
                    className={`hidden sm:inline text-xs font-semibold ${
                      active || done ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Create your pharmacy account
                </h1>
                <p className="text-sm text-slate-600">
                  Choose your pharmacy type carefully — PTR/PTC price fields are enabled
                  only for hospital / in-patient pharmacies.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => update({ pharmacyType: "retail" })}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    form.pharmacyType === "retail"
                      ? "border-brand-600 bg-brand-50 ring-2 ring-brand-500/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <Store className="h-5 w-5 text-brand-700" />
                  <div className="mt-2 font-bold text-slate-900">Retail Medical Store</div>
                  <div className="mt-1 text-xs text-slate-600">
                    Standard 11 UP FSDA retail disclosures &amp; weekly stock.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => update({ pharmacyType: "hospital" })}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    form.pharmacyType === "hospital"
                      ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <Hospital className="h-5 w-5 text-indigo-700" />
                  <div className="mt-2 font-bold text-slate-900">Hospital Pharmacy</div>
                  <div className="mt-1 text-xs text-slate-600">
                    Includes Manufacturer, Brand, Generic, PTR &amp; PTC module.
                  </div>
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Owner / Contact Name *</Label>
                  <Input
                    value={form.ownerName}
                    onChange={(e) =>
                      update({
                        ownerName: e.target.value,
                        licenceHolderName: form.licenceHolderName || e.target.value,
                      })
                    }
                    placeholder="e.g. Abhay Gupta"
                  />
                </div>
                <div>
                  <Label>Mobile Number *</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => update({ phone: e.target.value })}
                    placeholder="+91 98390 XXXXX"
                  />
                </div>
                <div>
                  <Label>Pharmacy Name *</Label>
                  <Input
                    value={form.pharmacyName}
                    onChange={(e) => {
                      const name = e.target.value;
                      update({ pharmacyName: name, slug: slugify(name) });
                    }}
                    placeholder="e.g. City Care Medical Store"
                  />
                </div>
                <div>
                  <Label>Public Website URL Slug *</Label>
                  <div className="flex items-center">
                    <span className="inline-flex h-10 items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-100 px-2.5 text-xs text-slate-500">
                      pharmasetu.in/
                    </span>
                    <Input
                      className="rounded-l-none font-mono text-xs"
                      value={form.slug}
                      onChange={(e) => update({ slug: slugify(e.target.value) })}
                      placeholder="city-care-medical"
                    />
                  </div>
                </div>
                <div>
                  <Label>Login Email *</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => update({ email: e.target.value })}
                    placeholder="owner@citycare.in"
                  />
                </div>
                <div>
                  <Label>Password (min 8 chars) *</Label>
                  <Input
                    type="password"
                    minLength={8}
                    value={form.password}
                    onChange={(e) => update({ password: e.target.value })}
                    placeholder="Create a secure password"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  onClick={() => {
                    if (
                      !form.ownerName ||
                      !form.pharmacyName ||
                      !form.email ||
                      form.password.length < 8 ||
                      !form.phone
                    ) {
                      setError(
                        "Please fill all required store and account fields (password min 8 characters)."
                      );
                      return;
                    }
                    setError("");
                    setStep(2);
                  }}
                >
                  Continue to Licence Details
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Drug licence &amp; licensed premises
                </h2>
                <p className="text-sm text-slate-600">
                  Enter details matching your actual drug licence. We do{" "}
                  <strong>not</strong> collect Aadhaar or PAN numbers.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Licence Holder Name (Person / Firm) *</Label>
                  <Input
                    value={form.licenceHolderName}
                    onChange={(e) => update({ licenceHolderName: e.target.value })}
                    placeholder="Exact name on drug licence"
                  />
                </div>
                <div>
                  <Label>Licence Form Type *</Label>
                  <Select
                    value={form.licenceFormType}
                    onChange={(e) => update({ licenceFormType: e.target.value })}
                  >
                    {LICENCE_FORM_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>Drug Licence Number *</Label>
                  <Input
                    value={form.licenceNumber}
                    onChange={(e) => update({ licenceNumber: e.target.value })}
                    placeholder="e.g. UP-LKO-2025-F20-001234"
                  />
                </div>
                <div>
                  <Label>Valid Until</Label>
                  <Input
                    type="date"
                    value={form.licenceValidUntil}
                    onChange={(e) => update({ licenceValidUntil: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Licensed Premises Address *</Label>
                  <Textarea
                    rows={2}
                    value={form.address}
                    onChange={(e) => update({ address: e.target.value })}
                    placeholder="Shop number, street, locality"
                  />
                </div>
                <div>
                  <Label>City *</Label>
                  <Input
                    value={form.city}
                    onChange={(e) => update({ city: e.target.value })}
                  />
                </div>
                <div>
                  <Label>District *</Label>
                  <Select
                    value={form.district}
                    onChange={(e) => update({ district: e.target.value })}
                  >
                    {UP_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>Pincode (6 digits) *</Label>
                  <Input
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => update({ pincode: e.target.value.replace(/\D/g, "") })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    if (
                      !form.licenceHolderName ||
                      !form.licenceNumber ||
                      !form.address ||
                      form.pincode.length !== 6
                    ) {
                      setError("Please complete all required licence and address fields.");
                      return;
                    }
                    setError("");
                    setStep(3);
                  }}
                >
                  Continue to Pharmacist
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Appointed pharmacist &amp; plan
                </h2>
                <p className="text-sm text-slate-600">
                  Only required public details are displayed. Full certificates stay
                  private for internal verification only.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Pharmacist Full Name *</Label>
                  <Input
                    value={form.pharmacistName}
                    onChange={(e) => update({ pharmacistName: e.target.value })}
                    placeholder="e.g. Priya Srivastava"
                  />
                </div>
                <div>
                  <Label>UP Pharmacy Council Reg. No. *</Label>
                  <Input
                    value={form.pharmacistRegNo}
                    onChange={(e) => update({ pharmacistRegNo: e.target.value })}
                    placeholder="e.g. UPPC-54829"
                  />
                </div>
                <div>
                  <Label>Qualification</Label>
                  <Input
                    value={form.pharmacistQualification}
                    onChange={(e) =>
                      update({ pharmacistQualification: e.target.value })
                    }
                    placeholder="B.Pharm / D.Pharm / Pharm.D"
                  />
                </div>
                <div>
                  <Label>Designation</Label>
                  <Input
                    value={form.pharmacistDesignation}
                    onChange={(e) =>
                      update({ pharmacistDesignation: e.target.value })
                    }
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-brand-700"
                  checked={form.pharmacistPhotoConsent}
                  onChange={(e) =>
                    update({ pharmacistPhotoConsent: e.target.checked })
                  }
                />
                <span className="text-slate-700">
                  I confirm that consent has been obtained from the appointed pharmacist
                  to publicly display their photograph on the pharmacy website (you can
                  upload their actual photo from the dashboard).
                </span>
              </label>

              <div>
                <Label>Select Plan (Commercial Fee — Not Government Fee)</Label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {(["basic", "professional", "premium"] as const).map((tier) => {
                    const p = PLAN_CATALOG[tier];
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => update({ plan: tier })}
                        className={`rounded-xl border p-3.5 text-left transition-all ${
                          form.plan === tier
                            ? "border-brand-600 bg-brand-50 ring-2 ring-brand-500/20"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="font-bold text-slate-900 text-sm">{p.name}</div>
                        <div className="mt-1 text-lg font-extrabold text-brand-700">
                          {formatINR(p.priceINR)}
                          <span className="text-xs font-normal text-slate-500">/mo</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  Platform review is an internal verification process, not government
                  certification. Confirm exact stock disclosure formats with your district
                  Drug Inspector.
                </span>
              </div>

              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                <div className="font-bold text-slate-900">
                  Required Legal &amp; DPDP Act Acknowledgements
                </div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-brand-700"
                    checked={form.acceptTermsPrivacy}
                    onChange={(e) =>
                      update({ acceptTermsPrivacy: e.target.checked })
                    }
                  />
                  <span>
                    I have read and agree to the{" "}
                    <Link href="/terms" target="_blank" className="font-semibold text-brand-700 underline">
                      Terms of Service
                    </Link>
                    ,{" "}
                    <Link href="/privacy" target="_blank" className="font-semibold text-brand-700 underline">
                      Privacy Policy
                    </Link>
                    , and{" "}
                    <Link href="/refund-policy" target="_blank" className="font-semibold text-brand-700 underline">
                      Refund Policy
                    </Link>
                    . *
                  </span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-brand-700"
                    checked={form.acceptAccuracyDeclaration}
                    onChange={(e) =>
                      update({ acceptAccuracyDeclaration: e.target.checked })
                    }
                  />
                  <span>
                    I declare that the drug licence number, premises address, and
                    appointed pharmacist details entered are true and belong to my
                    pharmacy. *
                  </span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-brand-700"
                    checked={form.acceptNoOnlineSales}
                    onChange={(e) =>
                      update({ acceptNoOnlineSales: e.target.checked })
                    }
                  />
                  <span>
                    I understand this public information website does{" "}
                    <strong>not</strong> authorise online medicine sales or delivery,
                    and PharmaSetu review is not government certification. *
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    if (
                      !form.acceptTermsPrivacy ||
                      !form.acceptAccuracyDeclaration ||
                      !form.acceptNoOnlineSales
                    ) {
                      setError(
                        "Please accept all three required legal acknowledgements above to register."
                      );
                      return;
                    }
                    handleSubmit();
                  }}
                >
                  {loading ? "Creating Website…" : "Launch Public Pharmacy Website"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <RegisterWizard />
    </Suspense>
  );
}
