"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Lock, Save, Trash2, Upload, UserCheck } from "lucide-react";
import type { Pharmacist } from "@/lib/types";
import { Button, Card, Input, Label } from "@/components/ui/primitives";

export default function DashboardPharmacistPage() {
  const [form, setForm] = useState<Partial<Pharmacist>>({
    fullName: "",
    registrationNumber: "",
    councilName: "Uttar Pradesh State Pharmacy Council",
    qualification: "B.Pharm",
    designation: "Registered Pharmacist-in-Charge",
    photoUrl: "",
    photoConsentGiven: false,
    privateCertificateRef: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard/pharmacist")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setError(d.error || "Could not load pharmacist profile.");
          return;
        }
        if (d.pharmacists?.[0]) {
          setForm(d.pharmacists[0]);
        }
      })
      .catch(() => setError("Network error while loading pharmacist details."));
  }, []);

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError("Please choose an image smaller than 1.5 MB.");
      e.target.value = "";
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, photoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/dashboard/pharmacist", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save pharmacist details.");
        return;
      }
      setForm(data.pharmacist);
      setMessage("Pharmacist details saved.");
    } catch {
      setError("Network error while saving pharmacist details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Appointed Pharmacist Details
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Pharmacist photograph is published publicly only when consent is checked.
          Registration certificates stay private for internal verification.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {form.photoUrl ? (
              <img
                src={form.photoUrl}
                alt="Pharmacist preview"
                className="h-32 w-32 rounded-2xl border border-slate-200 bg-slate-50 object-cover"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                <UserCheck className="h-8 w-8" />
              </div>
            )}
            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-900">
                Pharmacist Photograph
              </div>
              <p className="text-xs text-slate-500 max-w-md">
                Upload a clear front-facing photograph (PNG/JPG/SVG, max 1.5 MB).
              </p>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handlePhotoUpload}
                  />
                </label>
                {form.photoUrl && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-9 text-red-600 hover:bg-red-50"
                    onClick={() => setForm({ ...form, photoUrl: "" })}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Full Name</Label>
              <Input
                required
                value={form.fullName || ""}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <Label>State Pharmacy Council Registration Number</Label>
              <Input
                required
                value={form.registrationNumber || ""}
                onChange={(e) =>
                  setForm({ ...form, registrationNumber: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Qualification</Label>
              <Input
                required
                value={form.qualification || ""}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="B.Pharm / D.Pharm / Pharm.D"
              />
            </div>
            <div>
              <Label>Professional Designation</Label>
              <Input
                required
                value={form.designation || ""}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Pharmacy Council</Label>
              <Input
                value={form.councilName || ""}
                onChange={(e) => setForm({ ...form, councilName: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-slate-500" />
                Private Registration Certificate Reference (Never Displayed Publicly)
              </Label>
              <Input
                value={form.privateCertificateRef || ""}
                onChange={(e) =>
                  setForm({ ...form, privateCertificateRef: e.target.value })
                }
                placeholder="e.g. vault/my-store/uppc-certificate.pdf"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50/50 p-4 text-sm cursor-pointer">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-brand-700"
              checked={Boolean(form.photoConsentGiven)}
              onChange={(e) =>
                setForm({ ...form, photoConsentGiven: e.target.checked })
              }
            />
            <span className="text-slate-800">
              <strong>Publication Consent Recorded:</strong> I confirm that the
              appointed pharmacist has consented to displaying their photograph and
              registration number on the public pharmacy website.
            </span>
          </label>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : "Save Pharmacist Details"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
