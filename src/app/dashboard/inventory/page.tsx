"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileDown,
  FileSpreadsheet,
  Hospital,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { AvailabilityStatus } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Select,
} from "@/components/ui/primitives";

interface InventoryRow {
  inventoryId: string;
  medicineId: string;
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  packSize: string;
  category: string;
  availability: AvailabilityStatus;
  quantity: number;
  mrp: number;
  ptr?: number;
  ptc?: number;
}

const emptyItem = {
  medicineId: "" as string,
  name: "",
  brandName: "",
  genericName: "",
  manufacturer: "",
  strength: "",
  packSize: "Strip of 10 Tablets",
  category: "General",
  availability: "available" as AvailabilityStatus,
  quantity: 25,
  mrp: 100,
  ptr: 0,
  ptc: 0,
};

export default function DashboardInventoryPage() {
  const [pharmacyType, setPharmacyType] = useState<"retail" | "hospital">("retail");
  const [items, setItems] = useState<InventoryRow[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState(emptyItem);
  const [publishNote, setPublishNote] = useState("Weekly stock review verified.");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isHospital = pharmacyType === "hospital";

  async function load() {
    const res = await fetch("/api/dashboard/inventory");
    const data = await res.json();
    setPharmacyType(data.pharmacyType || "retail");
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category))).sort(),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return items.filter((row) => {
      if (statusFilter !== "all" && row.availability !== statusFilter) return false;
      if (categoryFilter !== "all" && row.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        row.brandName.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.genericName.toLowerCase().includes(q) ||
        row.manufacturer.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter, categoryFilter]);

  const stats = useMemo(
    () => ({
      total: items.length,
      available: items.filter((i) => i.availability === "available").length,
      low: items.filter((i) => i.availability === "low_stock").length,
      out: items.filter((i) => i.availability === "unavailable").length,
      units: items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0),
    }),
    [items]
  );

  function openAdd() {
    setForm(emptyItem);
    setModalMode("add");
    setError("");
  }

  function openEdit(row: InventoryRow) {
    setForm({
      medicineId: row.medicineId,
      name: row.name,
      brandName: row.brandName,
      genericName: row.genericName,
      manufacturer: row.manufacturer,
      strength: row.strength,
      packSize: row.packSize || "Standard Pack",
      category: row.category || "General",
      availability: row.availability,
      quantity: row.quantity,
      mrp: row.mrp,
      ptr: row.ptr ?? 0,
      ptc: row.ptc ?? 0,
    });
    setModalMode("edit");
    setError("");
  }

  async function handleSubmitModal(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const isEdit = modalMode === "edit";
    const res = await fetch("/api/dashboard/inventory", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Could not save medicine.");
      return;
    }
    setModalMode(null);
    setMessage(
      isEdit
        ? `Updated ${form.brandName} successfully.`
        : `Added ${form.brandName} to inventory.`
    );
    load();
  }

  async function quickStatusChange(row: InventoryRow, availability: AvailabilityStatus) {
    setError("");
    try {
      const res = await fetch("/api/dashboard/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          medicineId: row.medicineId,
          name: row.name,
          brandName: row.brandName,
          genericName: row.genericName,
          manufacturer: row.manufacturer,
          strength: row.strength,
          packSize: row.packSize,
          category: row.category,
          availability,
          quantity: availability === "unavailable" ? 0 : row.quantity || 10,
          mrp: row.mrp,
          ptr: row.ptr,
          ptc: row.ptc,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Could not update availability.");
        return;
      }
      setMessage(`Updated availability of ${row.brandName}.`);
      load();
    } catch {
      setError("Network error while updating availability.");
    }
  }

  async function handleDelete(row: InventoryRow) {
    if (confirmDeleteId !== row.medicineId) {
      setConfirmDeleteId(row.medicineId);
      return;
    }
    setError("");
    try {
      const res = await fetch(`/api/dashboard/inventory?medicineId=${row.medicineId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Could not delete medicine.");
        return;
      }
      setConfirmDeleteId(null);
      setMessage(`Removed ${row.brandName}.`);
      load();
    } catch {
      setError("Network error while deleting medicine.");
    }
  }

  async function handleExcelUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    setMessage("");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/dashboard/inventory/import", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    setBusy(false);
    e.target.value = "";
    if (!res.ok) {
      setError(data.error || "Excel import failed.");
      return;
    }
    setMessage(
      `Imported ${data.importedCount} new and updated ${data.updatedCount} medicines from "${file.name}". Stock history recorded!`
    );
    load();
  }

  async function handlePublishWeekly() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/dashboard/stock/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: publishNote }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not publish weekly stock update.");
        return;
      }
      setMessage(
        "Weekly stock update published! Your public website timestamp and Update History are now refreshed."
      );
    } catch {
      setError("Network error while publishing weekly stock update.");
    } finally {
      setBusy(false);
    }
  }

  const margin = isHospital ? (Number(form.ptc) || 0) - (Number(form.ptr) || 0) : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Medicine Inventory &amp; Weekly Stock
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isHospital
              ? "Hospital mode active: manage Manufacturer, Brand, Generic, PTR & PTC pricing alongside weekly stock."
              : "Retail mode: manage weekly medicine stock availability (PTR/PTC disabled for standard retail stores)."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/dashboard/inventory/export"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileDown className="h-3.5 w-3.5" />
            Export .xlsx
          </a>
          <a
            href="/api/dashboard/inventory/template"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Template
          </a>
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-300 bg-brand-50 px-3 text-xs font-semibold text-brand-800 hover:bg-brand-100">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Import Excel / CSV
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="sr-only"
              onChange={handleExcelUpload}
            />
          </label>
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add Medicine
          </Button>
        </div>
      </div>

      {/* Live Inventory KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Card className="p-3.5">
          <div className="text-[11px] font-medium text-slate-500">Total SKUs</div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
            {stats.total}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-medium text-emerald-700">Available</div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-700">
            {stats.available}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-medium text-amber-700">Low Stock</div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums text-amber-600">
            {stats.low}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-medium text-red-700">Unavailable</div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums text-red-600">
            {stats.out}
          </div>
        </Card>
        <Card className="p-3.5 col-span-2 sm:col-span-1">
          <div className="text-[11px] font-medium text-slate-500">Total Units</div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums text-brand-700">
            {stats.units.toLocaleString("en-IN")}
          </div>
        </Card>
      </div>

      {isHospital && (
        <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs text-indigo-900">
          <Hospital className="h-4 w-4 shrink-0 text-indigo-700" />
          <span>
            <strong>PTR / PTC Transparency Active:</strong> PTR = actual purchase price
            to retailer; PTC = selling price charged to patient. Margin is calculated
            live when editing.
          </span>
        </div>
      )}

      {message && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {message}
          </span>
          <button
            type="button"
            onClick={() => setMessage("")}
            className="text-emerald-700 hover:text-emerald-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Weekly Publish Bar */}
      <Card className="p-4 bg-gradient-to-r from-brand-50 to-white border-brand-200">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <Input
            className="flex-1 bg-white"
            value={publishNote}
            onChange={(e) => setPublishNote(e.target.value)}
            placeholder="Note for this weekly stock publication…"
          />
          <Button disabled={busy} onClick={handlePublishWeekly}>
            <Send className="h-4 w-4" />
            Publish Weekly Stock Update
          </Button>
        </div>
      </Card>

      {/* Search & Filters */}
      <Card className="p-3.5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-6 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              className="pl-9"
              placeholder="Search brand, medicine name, generic/salt, or manufacturer…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="low_stock">Low Stock</option>
              <option value="unavailable">Unavailable</option>
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Inventory Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Brand / Medicine</th>
                <th className="px-4 py-3">Generic &amp; Manufacturer</th>
                <th className="px-4 py-3">Strength / Pack</th>
                {isHospital && (
                  <>
                    <th className="px-4 py-3 text-right text-indigo-800">PTR</th>
                    <th className="px-4 py-3 text-right text-indigo-800">PTC</th>
                  </>
                )}
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">MRP</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.inventoryId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <div className="font-semibold text-slate-900">{row.brandName}</div>
                    <div className="text-xs text-slate-500">
                      {row.name} •{" "}
                      <span className="text-slate-400">{row.category}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="text-slate-800">{row.genericName}</div>
                    <div className="text-slate-500">{row.manufacturer}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <div className="font-medium">{row.strength}</div>
                    <div className="text-slate-400">{row.packSize}</div>
                  </td>
                  {isHospital && (
                    <>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold text-slate-900">
                        {formatINR(row.ptr ?? 0)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-bold text-indigo-700">
                        {formatINR(row.ptc ?? 0)}
                      </td>
                    </>
                  )}
                  <td className="px-4 py-3 text-right tabular-nums text-xs font-semibold text-slate-700">
                    {row.quantity}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-800 font-medium">
                    {formatINR(row.mrp)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={row.availability}
                      onChange={(e) =>
                        quickStatusChange(row, e.target.value as AvailabilityStatus)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                    >
                      <option value="available">Available</option>
                      <option value="low_stock">Low Stock</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-brand-50 hover:text-brand-700 mr-1"
                      title="Edit medicine"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(row)}
                      onBlur={() => setConfirmDeleteId(null)}
                      className={`inline-flex h-8 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors ${
                        confirmDeleteId === row.medicineId
                          ? "bg-red-600 text-white hover:bg-red-700"
                          : "w-8 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      }`}
                      title={
                        confirmDeleteId === row.medicineId
                          ? "Click again to confirm deletion"
                          : "Delete medicine"
                      }
                    >
                      {confirmDeleteId === row.medicineId ? (
                        "Confirm"
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={isHospital ? 9 : 7}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    {items.length === 0
                      ? "No medicines yet. Click Add Medicine or upload an Excel / CSV sheet."
                      : "No medicines match your search or filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-2.5 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            Showing <strong>{filtered.length}</strong> of {items.length} item(s)
          </span>
          <Badge tone="green">Excel tip: Export .xlsx → edit offline → Import back</Badge>
        </div>
      </Card>

      {/* Add / Edit Medicine Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {modalMode === "edit" ? "Edit Medicine Item" : "Add Medicine Item"}
                </h2>
                <p className="text-xs text-slate-500">
                  Changes sync directly to your public pharmacy website.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitModal} className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Brand Name *</Label>
                <Input
                  required
                  value={form.brandName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      brandName: e.target.value,
                      name: form.name || e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label>Medicine Name *</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Generic Name / Salt *</Label>
                <Input
                  required
                  value={form.genericName}
                  onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                />
              </div>
              <div>
                <Label>Manufacturer *</Label>
                <Input
                  required
                  value={form.manufacturer}
                  onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                />
              </div>
              <div>
                <Label>Category</Label>
                <Input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Antibiotic, Cardiac, General…"
                />
              </div>
              <div>
                <Label>Strength *</Label>
                <Input
                  required
                  placeholder="e.g. 500 mg"
                  value={form.strength}
                  onChange={(e) => setForm({ ...form, strength: e.target.value })}
                />
              </div>
              <div>
                <Label>Pack Size</Label>
                <Input
                  value={form.packSize}
                  onChange={(e) => setForm({ ...form, packSize: e.target.value })}
                />
              </div>
              <div>
                <Label>MRP (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label>Stock Quantity</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Availability Status</Label>
                <Select
                  value={form.availability}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      availability: e.target.value as AvailabilityStatus,
                    })
                  }
                >
                  <option value="available">Available</option>
                  <option value="low_stock">Low Stock</option>
                  <option value="unavailable">Unavailable</option>
                </Select>
              </div>

              {isHospital && (
                <div className="sm:col-span-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 grid gap-4 sm:grid-cols-3 items-end">
                  <div>
                    <Label className="text-indigo-900">PTR — Purchase (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      className="bg-white"
                      value={form.ptr}
                      onChange={(e) => setForm({ ...form, ptr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label className="text-indigo-900">PTC — Patient (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      className="bg-white"
                      value={form.ptc}
                      onChange={(e) => setForm({ ...form, ptc: Number(e.target.value) })}
                    />
                  </div>
                  <div className="rounded-lg bg-white border border-indigo-200 px-3 py-2 text-xs">
                    <div className="text-slate-500">Difference (PTC − PTR)</div>
                    <div
                      className={`font-bold tabular-nums text-sm ${
                        margin < 0 ? "text-red-600" : "text-indigo-800"
                      }`}
                    >
                      {formatINR(margin)}
                    </div>
                  </div>
                </div>
              )}

              <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalMode(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={busy}>
                  <Upload className="h-4 w-4" />
                  {modalMode === "edit" ? "Update Medicine" : "Save Medicine"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
