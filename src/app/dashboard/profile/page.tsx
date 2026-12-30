"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Hospital,
  ImagePlus,
  Save,
  Store,
  Trash2,
} from "lucide-react";
import { UP_DISTRICTS } from "@/lib/constants";
import type { Pharmacy } from "@/lib/types";
import { getInitials } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/primitives";

export default function DashboardProfilePage() {
  const [form, setForm] = useState<Pharmacy | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard/profile")
      .then((r) => r.json())
      .then((d) => setForm(d.pharmacy));
  }, []);

  if (!form) {
    return <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />;
  }

  function handleImageUpload(
    field: "logoUrl" | "shopPhotoUrl",
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError("Please upload an image smaller than 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => (prev ? { ...prev, [field]: reader.result as string } : prev));
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMessage("");
    setError("");
    const res = await fetch("/api/dashboard/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        type: form.type,
        tagline: form.tagline || "",
        address: form.address,
        city: form.city,
        district: form.district,
        pincode: form.pincode,
        phone: form.phone,
        whatsapp: form.whatsapp || "",
        email: form.email,
        openingHours: form.openingHours,
        mapsUrl: form.mapsUrl || "",
        licenceHolderName: form.licenceHolderName,
        logoUrl: form.logoUrl || "",
        shopPhotoUrl: form.shopPhotoUrl || "",
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Could not save profile.");
      return;
    }
    setForm(data.pharmacy);
    setMessage("Pharmacy profile, branding, and contact details saved live.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Pharmacy Profile &amp; Branding
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Changes update your public pharmacy website immediately.
          </p>
        </div>
        <Link
          href={`/${form.slug}`}
          target="_blank"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Preview Live Site <ExternalLink className="h-3.5 w-3.5" />
        </Link>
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

      {/* Live Header Preview */}
      <Card className="p-4 bg-slate-50 border-dashed border-slate-300">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Public Header Preview
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white border border-slate-200 p-3.5">
          <div className="flex items-center gap-3">
            {form.logoUrl ? (
              <img
                src={form.logoUrl}
                alt="Logo preview"
                className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 font-bold text-white">
                {getInitials(form.name || "PS")}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">{form.name}</span>
                <Badge tone={form.type === "hospital" ? "purple" : "green"}>
                  {form.type === "hospital" ? "Hospital Pharmacy" : "Retail Pharmacy"}
                </Badge>
              </div>
              <div className="text-xs text-slate-500">
                {form.city}, Uttar Pradesh – {form.pincode} • {form.openingHours}
              </div>
            </div>
          </div>
          <span className="font-mono text-xs text-brand-700">/{form.slug}</span>
        </div>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-6">
          {/* Logo & Shop Photo Uploads */}
          <div className="grid gap-6 sm:grid-cols-2 border-b border-slate-100 pb-6">
            <div>
              <Label>Pharmacy Logo (Optional, max 1.5 MB)</Label>
              <div className="flex items-center gap-4">
                {form.logoUrl ? (
                  <img
                    src={form.logoUrl}
                    alt="Store logo"
                    className="h-16 w-16 rounded-xl border border-slate-200 object-cover bg-white"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs font-bold text-slate-400">
                    {getInitials(form.name || "PS")}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <ImagePlus className="h-3.5 w-3.5" />
                    Upload Logo
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleImageUpload("logoUrl", e)}
                    />
                  </label>
                  {form.logoUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-red-600"
                      onClick={() => setForm({ ...form, logoUrl: "" })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <Label>Shop Front Photograph (Optional, max 1.5 MB)</Label>
              <div className="flex items-center gap-4">
                {form.shopPhotoUrl ? (
                  <img
                    src={form.shopPhotoUrl}
                    alt="Shop front"
                    className="h-16 w-24 rounded-xl border border-slate-200 object-cover bg-white"
                  />
                ) : (
                  <div className="flex h-16 w-24 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[10px] font-medium text-slate-400">
                    No photo
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <ImagePlus className="h-3.5 w-3.5" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleImageUpload("shopPhotoUrl", e)}
                    />
                  </label>
                  {form.shopPhotoUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-red-600"
                      onClick={() => setForm({ ...form, shopPhotoUrl: "" })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <Label>Pharmacy Category (Controls PTR / PTC Module)</Label>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, type: "retail" })}
                className={`rounded-xl border p-4 text-left ${
                  form.type === "retail"
                    ? "border-brand-600 bg-brand-50 ring-2 ring-brand-500/20"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Store className="h-4 w-4 text-brand-700" />
                  Retail Medical Store
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  PTR/PTC fields remain hidden for standard standalone retail stores.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, type: "hospital" })}
                className={`rounded-xl border p-4 text-left ${
                  form.type === "hospital"
                    ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-indigo-950">
                  <Hospital className="h-4 w-4 text-indigo-700" />
                  Hospital / In-Patient Pharmacy
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Enables Manufacturer, Brand, Generic, PTR &amp; PTC public disclosures.
                </p>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Pharmacy Name</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Licence Holder Name</Label>
              <Input
                required
                value={form.licenceHolderName}
                onChange={(e) =>
                  setForm({ ...form, licenceHolderName: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Short Tagline</Label>
              <Input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Licensed Premises Address</Label>
              <Textarea
                rows={2}
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div>
              <Label>City</Label>
              <Input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <Label>District</Label>
              <Select
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              >
                {UP_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Pincode</Label>
              <Input
                maxLength={6}
                required
                value={form.pincode}
                onChange={(e) =>
                  setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })
                }
              />
            </div>
            <div>
              <Label>Business Hours</Label>
              <Input
                required
                value={form.openingHours}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              />
            </div>
            <div>
              <Label>Public Contact Phone</Label>
              <Input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <Label>WhatsApp Number</Label>
              <Input
                value={form.whatsapp || ""}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </div>
            <div>
              <Label>Public Email</Label>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <Label>Google Maps Link</Label>
              <Input
                value={form.mapsUrl || ""}
                onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
                placeholder="https://maps.google.com/?q=..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : "Save Profile & Branding"}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
