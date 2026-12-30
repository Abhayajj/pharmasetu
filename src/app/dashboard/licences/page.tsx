"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileBadge2,
  Lock,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { LICENCE_FORM_OPTIONS } from "@/lib/constants";
import type { Licence } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Select,
} from "@/components/ui/primitives";

const emptyForm = {
  id: "",
  formType: LICENCE_FORM_OPTIONS[0],
  licenceNumber: "",
  holderName: "",
  issuedDate: "2024-01-01",
  validUntil: "2029-12-31",
  licensedAddress: "",
  status: "active" as Licence["status"],
  privateDocRef: "",
};

function daysUntilExpiry(iso: string): number | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function DashboardLicencesPage() {
  const [licences, setLicences] = useState<Licence[]>([]);
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/dashboard/licences");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not load drug licences.");
        return;
      }
      setLicences(data.licences || []);
    } catch {
      setError("Network error while loading licences.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setForm(emptyForm);
    setModalMode("add");
  }

  function openEdit(lic: Licence) {
    setForm({
      id: lic.id,
      formType: lic.formType,
      licenceNumber: lic.licenceNumber,
      holderName: lic.holderName,
      issuedDate: lic.issuedDate,
      validUntil: lic.validUntil,
      licensedAddress: lic.licensedAddress,
      status: lic.status,
      privateDocRef: lic.privateDocRef || "",
    });
    setModalMode("edit");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    const isEdit = modalMode === "edit";
    try {
      const res = await fetch("/api/dashboard/licences", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save licence.");
        return;
      }
      setModalMode(null);
      setMessage(
        isEdit
          ? `Updated ${form.licenceNumber}.`
          : `Added ${form.formType} (${form.licenceNumber}).`
      );
      load();
    } catch {
      setError("Network error while saving licence.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(lic: Licence) {
    if (confirmDeleteId !== lic.id) {
      setConfirmDeleteId(lic.id);
      return;
    }
    setError("");
    try {
      const res = await fetch(`/api/dashboard/licences?id=${lic.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Could not remove licence.");
        return;
      }
      setConfirmDeleteId(null);
      setMessage(`Removed ${lic.licenceNumber}.`);
      load();
    } catch {
      setError("Network error while removing licence.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Drug Licence Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Publish every applicable licence (Form 20, Form 21, etc.) matching your
            actual documents. Renewal alerts trigger automatically within 60 days.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Licence
        </Button>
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

      <div className="grid gap-4 md:grid-cols-2">
        {licences.map((lic) => {
          const daysLeft = daysUntilExpiry(lic.validUntil);
          const expiringSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 60;
          const expired = daysLeft !== null && daysLeft < 0;

          return (
            <Card key={lic.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <FileBadge2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">{lic.formType}</div>
                      <div className="font-mono text-sm font-semibold text-brand-700">
                        {lic.licenceNumber}
                      </div>
                    </div>
                  </div>
                  <Badge
                    tone={
                      lic.status === "active" && !expiringSoon && !expired
                        ? "green"
                        : expired
                        ? "red"
                        : expiringSoon || lic.status === "expiring_soon"
                        ? "amber"
                        : "blue"
                    }
                  >
                    {expired
                      ? "Expired"
                      : expiringSoon
                      ? `Expires in ${daysLeft}d`
                      : lic.status.replace(/_/g, " ")}
                  </Badge>
                </div>

                {(expiringSoon || expired) && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>
                      {expired
                        ? "This licence validity date has passed. Please update renewal details."
                        : `Renewal due in ${daysLeft} day(s). Click Edit to update once renewed.`}
                    </span>
                  </div>
                )}

                <div className="mt-4 space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <div>
                    <strong>Holder:</strong> {lic.holderName}
                  </div>
                  <div>
                    <strong>Validity:</strong> {formatDate(lic.issuedDate)} –{" "}
                    {formatDate(lic.validUntil)}
                  </div>
                  <div>
                    <strong>Premises:</strong> {lic.licensedAddress}
                  </div>
                  {lic.privateDocRef && (
                    <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-500 mt-2">
                      <Lock className="h-3 w-3 shrink-0" />
                      <span>Private doc ref (hidden publicly): {lic.privateDocRef}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(lic)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit / Renew
                </Button>
                <Button
                  size="sm"
                  variant={confirmDeleteId === lic.id ? "danger" : "ghost"}
                  className={
                    confirmDeleteId === lic.id
                      ? ""
                      : "text-red-600 hover:bg-red-50"
                  }
                  onClick={() => handleDelete(lic)}
                  onBlur={() => setConfirmDeleteId(null)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {confirmDeleteId === lic.id ? "Confirm Remove" : "Remove"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add / Edit Licence Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]">
          <Card className="w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                {modalMode === "edit" ? "Edit / Renew Drug Licence" : "Add Drug Licence"}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Licence Form Type</Label>
                <Select
                  value={form.formType}
                  onChange={(e) => setForm({ ...form, formType: e.target.value })}
                >
                  {LICENCE_FORM_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Licence Number</Label>
                <Input
                  required
                  value={form.licenceNumber}
                  onChange={(e) => setForm({ ...form, licenceNumber: e.target.value })}
                  placeholder="UP-LKO-2025-F20-XXXXXX"
                />
              </div>
              <div>
                <Label>Holder Name</Label>
                <Input
                  required
                  value={form.holderName}
                  onChange={(e) => setForm({ ...form, holderName: e.target.value })}
                />
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as Licence["status"] })
                  }
                >
                  <option value="active">Active</option>
                  <option value="under_verification">Under Verification</option>
                  <option value="expiring_soon">Expiring Soon</option>
                  <option value="expired">Expired</option>
                </Select>
              </div>
              <div>
                <Label>Issued Date</Label>
                <Input
                  type="date"
                  required
                  value={form.issuedDate}
                  onChange={(e) => setForm({ ...form, issuedDate: e.target.value })}
                />
              </div>
              <div>
                <Label>Valid Until</Label>
                <Input
                  type="date"
                  required
                  value={form.validUntil}
                  onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Licensed Premises Address</Label>
                <Input
                  required
                  value={form.licensedAddress}
                  onChange={(e) => setForm({ ...form, licensedAddress: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label className="flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-slate-500" />
                  Private Verification Doc Ref (NOT shown publicly)
                </Label>
                <Input
                  value={form.privateDocRef}
                  onChange={(e) => setForm({ ...form, privateDocRef: e.target.value })}
                  placeholder="e.g. vault/my-store/form20-scan.pdf"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalMode(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : modalMode === "edit" ? "Update Licence" : "Save Licence"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
