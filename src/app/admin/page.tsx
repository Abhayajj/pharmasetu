"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Ban,
  Bell,
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  History,
  IndianRupee,
  Megaphone,
  RefreshCw,
  Search,
  ShieldAlert,
  Store,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PLAN_CATALOG } from "@/lib/constants";
import type { AuditLog, Payment, Pharmacy, PlanTier, Subscription } from "@/lib/types";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { Badge, Button, Card, Input, Label, Select, Textarea } from "@/components/ui/primitives";

interface AdminPharmacy extends Pharmacy {
  licenceCount: number;
  pharmacistName: string;
  pharmacistRegNo: string;
  inventoryCount: number;
  hospitalPricingCount: number;
  subscription: Subscription | null;
  readinessScore: number;
  daysSinceStockUpdate: number | null;
  stockOverdue: boolean;
}

interface AdminData {
  metrics: {
    totalPharmacies: number;
    activePharmacies: number;
    pendingReview: number;
    overdueStockCount: number;
    hospitalCount: number;
    mrr: number;
    totalRevenue: number;
  };
  pharmacies: AdminPharmacy[];
  planDistribution: { plan: string; count: number; mrr: number }[];
  typeDistribution: { name: string; value: number }[];
  stockFreshness: { name: string; value: number }[];
  payments: Payment[];
  auditLogs: AuditLog[];
}

interface SupportTicketItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  pharmacySlug?: string;
  category: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}

export default function SuperAdminPage() {
  const [data, setData] = useState<AdminData | null>(null);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [tab, setTab] = useState<
    "overview" | "pharmacies" | "revenue" | "support" | "audit"
  >("overview");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [planTarget, setPlanTarget] = useState<AdminPharmacy | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>("professional");
  const [recordPayment, setRecordPayment] = useState(true);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastType, setBroadcastType] = useState<
    "weekly_reminder" | "licence_alert" | "system"
  >("system");
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const [res, tktRes] = await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/admin/support"),
      ]);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load admin console.");
        return;
      }
      setError("");
      setData(json);
      if (tktRes.ok) {
        const td = await tktRes.json();
        setTickets(td.tickets || []);
      }
    } catch {
      setError("Network error while loading admin overview.");
    }
  }

  async function updateTicketStatus(
    id: string,
    status: "open" | "in_progress" | "resolved"
  ) {
    const res = await fetch("/api/admin/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      flash(`Updated ticket status to ${status.replace(/_/g, " ")}.`);
      load();
    }
  }

  useEffect(() => {
    load();
  }, []);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  const filteredPharmacies = useMemo(() => {
    if (!data) return [];
    const q = query.toLowerCase().trim();
    return data.pharmacies.filter((p) => {
      if (filter === "retail" && p.type !== "retail") return false;
      if (filter === "hospital" && p.type !== "hospital") return false;
      if (filter === "pending" && p.verificationStatus !== "pending_review") return false;
      if (filter === "overdue" && !p.stockOverdue) return false;
      if (filter === "suspended" && p.status !== "suspended") return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        p.pharmacistName.toLowerCase().includes(q)
      );
    });
  }, [data, query, filter]);

  async function updatePharmacy(
    id: string,
    payload: {
      status?: string;
      verificationStatus?: string;
      plan?: PlanTier;
      recordPayment?: boolean;
    },
    label: string
  ) {
    try {
      const res = await fetch(`/api/admin/pharmacies/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Failed to update pharmacy.");
        return;
      }
      setError("");
      flash(label);
      load();
    } catch {
      setError("Network error while updating pharmacy.");
    }
  }

  async function sendReminder(pharmacy: AdminPharmacy) {
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacyId: pharmacy.id,
          title: "Weekly stock update reminder",
          message: `Please publish your updated weekly medicine stock on /${pharmacy.slug}.`,
          type: "weekly_reminder",
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Failed to send reminder.");
        return;
      }
      setError("");
      flash(`Weekly reminder sent to ${pharmacy.name}.`);
      load();
    } catch {
      setError("Network error while sending reminder.");
    }
  }

  async function sendBroadcast(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacyId: null,
          title: broadcastTitle,
          message: broadcastMessage,
          type: broadcastType,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Failed to send broadcast announcement.");
        return;
      }
      setBroadcastOpen(false);
      setBroadcastTitle("");
      setBroadcastMessage("");
      setError("");
      flash("Broadcast announcement sent to all pharmacies.");
      load();
    } catch {
      setError("Network error while sending announcement.");
    }
  }

  function exportCsv() {
    if (!data) return;
    const headers = [
      "Name",
      "Slug",
      "Type",
      "City",
      "District",
      "Pharmacist",
      "RegNo",
      "ReadinessScore",
      "StockItems",
      "LastStockUpdate",
      "Overdue",
      "Plan",
      "MRR",
      "Status",
      "InternalReview",
    ];
    const rows = data.pharmacies.map((p) => [
      p.name,
      p.slug,
      p.type,
      p.city,
      p.district,
      p.pharmacistName,
      p.pharmacistRegNo,
      `${p.readinessScore}%`,
      p.inventoryCount,
      p.lastStockUpdatedAt || "",
      p.stockOverdue ? "YES" : "NO",
      p.subscription?.plan || "",
      p.subscription?.monthlyPriceINR ?? 0,
      p.status,
      p.verificationStatus,
    ]);
    const csv = [headers, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pharmasetu-pharmacies-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!data) {
    if (error) {
      return (
        <Card className="p-6 border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </Card>
      );
    }
    return <div className="h-72 rounded-2xl bg-slate-200 animate-pulse" />;
  }

  const pharmacyNameMap = new Map(data.pharmacies.map((p) => [p.id, p.name]));
  const { metrics, pharmacies, planDistribution, typeDistribution, stockFreshness } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            PharmaSetu Super Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage registered UP pharmacies, internal record reviews, stock freshness
            monitoring, and SaaS revenue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setBroadcastOpen(true)}
          >
            <Megaphone className="h-3.5 w-3.5" />
            Broadcast
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Important disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <span>
          <strong>Internal Verification Only:</strong> Approving or reviewing a
          pharmacy here is an internal PharmaSetu business process,{" "}
          <em>not</em> government approval or UP FSDA certification.
        </span>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toast}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Pharmacies</div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
            {metrics.totalPharmacies}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {metrics.hospitalCount} hospital •{" "}
            {metrics.totalPharmacies - metrics.hospitalCount} retail
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">Active Sites</div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-emerald-700">
            {metrics.activePharmacies}
          </div>
          <div className="text-xs text-slate-500 mt-1">Publicly accessible</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">Pending Review</div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-sky-700">
            {metrics.pendingReview}
          </div>
          <div className="text-xs text-slate-500 mt-1">Internal verification queue</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">Overdue Stock (&gt;7d)</div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-amber-600">
            {metrics.overdueStockCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Needs reminder</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">Monthly Recurring</div>
          <div className="mt-2 text-3xl font-extrabold tabular-nums text-brand-700">
            {formatINR(metrics.mrr)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Total collected: {formatINR(metrics.totalRevenue)}
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "overview", label: "Analytics Overview" },
          { id: "pharmacies", label: `Pharmacies (${pharmacies.length})` },
          { id: "revenue", label: "Subscriptions & Payments" },
          { id: "support", label: `Support & Grievances (${tickets.length})` },
          { id: "audit", label: "Audit Logs" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.id
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-brand-700" />
              MRR by Subscription Tier
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={planDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="plan" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val: number) => formatINR(val)} />
                  <Bar dataKey="mrr" fill="#128160" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="font-bold text-slate-900 text-sm mb-3">
                Retail vs. Hospital Pharmacies
              </h2>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={typeDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={36}
                      outerRadius={60}
                    >
                      <Cell fill="#128160" />
                      <Cell fill="#4f46e5" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 text-xs">
                <span>
                  Retail: <strong>{typeDistribution[0]?.value}</strong>
                </span>
                <span>
                  Hospital: <strong>{typeDistribution[1]?.value}</strong>
                </span>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="font-bold text-slate-900 text-sm mb-3">
                Weekly Stock Freshness
              </h2>
              <div className="space-y-2 text-xs">
                {stockFreshness.map((sf, idx) => (
                  <div
                    key={sf.name}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"
                  >
                    <span className="font-medium text-slate-700">{sf.name}</span>
                    <Badge tone={idx === 0 ? "green" : "amber"}>{sf.value}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "pharmacies" && (
        <div className="space-y-4">
          <Card className="p-3.5">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-7 relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                <Input
                  className="pl-9"
                  placeholder="Search pharmacy name, URL slug, city, district, or pharmacist…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="md:col-span-5">
                <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="all">All Pharmacies ({pharmacies.length})</option>
                  <option value="retail">Retail Only</option>
                  <option value="hospital">Hospital Only (PTR/PTC)</option>
                  <option value="pending">Pending Internal Review</option>
                  <option value="overdue">Overdue Stock (&gt;7 days)</option>
                  <option value="suspended">Suspended</option>
                </Select>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Pharmacy</th>
                    <th className="px-4 py-3.5">Type / Plan</th>
                    <th className="px-4 py-3.5">Pharmacist</th>
                    <th className="px-4 py-3.5">Readiness</th>
                    <th className="px-4 py-3.5">Stock Update</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPharmacies.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Store className="h-3.5 w-3.5 text-slate-400" />
                          {p.name}
                        </div>
                        <Link
                          href={`/${p.slug}`}
                          target="_blank"
                          className="font-mono text-xs text-brand-700 hover:underline inline-flex items-center gap-1"
                        >
                          /{p.slug} <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <Badge tone={p.type === "hospital" ? "purple" : "green"}>
                          {p.type}
                        </Badge>
                        <div className="mt-1 capitalize text-slate-500">
                          {p.subscription?.plan || "—"} (
                          {p.subscription
                            ? formatINR(p.subscription.monthlyPriceINR)
                            : "—"}
                          )
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-semibold text-slate-800">
                          {p.pharmacistName}
                        </div>
                        <div className="font-mono text-slate-500">
                          {p.pharmacistRegNo}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-bold tabular-nums text-slate-900">
                          {p.readinessScore}%
                        </div>
                        <div className="h-1.5 w-16 rounded-full bg-slate-200 mt-1 overflow-hidden">
                          <div
                            className="h-full bg-brand-600"
                            style={{ width: `${p.readinessScore}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div>{formatDate(p.lastStockUpdatedAt)}</div>
                        {p.stockOverdue && (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold mt-0.5">
                            <AlertTriangle className="h-3 w-3" /> Overdue
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs space-y-1">
                        <div>
                          <Badge
                            tone={
                              p.status === "active"
                                ? "green"
                                : p.status === "suspended"
                                ? "red"
                                : "amber"
                            }
                          >
                            {p.status}
                          </Badge>
                        </div>
                        <div className="text-[11px] text-slate-500 capitalize">
                          {p.verificationStatus.replace(/_/g, " ")}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {p.verificationStatus !== "verified_internal" && (
                            <Button
                              size="sm"
                              onClick={() =>
                                updatePharmacy(
                                  p.id,
                                  {
                                    status: "active",
                                    verificationStatus: "verified_internal",
                                  },
                                  `Marked ${p.name} as internally reviewed (non-government).`
                                )
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Review OK
                            </Button>
                          )}
                          {p.verificationStatus !== "changes_requested" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                updatePharmacy(
                                  p.id,
                                  { verificationStatus: "changes_requested" },
                                  `Requested updates from ${p.name}.`
                                )
                              }
                              title="Request changes from pharmacy"
                            >
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setPlanTarget(p);
                              setSelectedPlan(p.subscription?.plan ?? "professional");
                              setRecordPayment(true);
                            }}
                            title="Change Plan"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => sendReminder(p)}
                          >
                            <Bell className="h-3.5 w-3.5" />
                            Remind
                          </Button>
                          {p.status === "active" ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() =>
                                updatePharmacy(
                                  p.id,
                                  { status: "suspended" },
                                  `Suspended ${p.name}.`
                                )
                              }
                            >
                              <Ban className="h-3.5 w-3.5" />
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                updatePharmacy(
                                  p.id,
                                  { status: "active" },
                                  `Reactivated ${p.name}.`
                                )
                              }
                            >
                              Activate
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredPharmacies.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-10 text-center text-sm text-slate-500"
                      >
                        No pharmacies match your search/filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === "revenue" && (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-bold text-slate-900">Payment Ledger</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-4 py-3">Pharmacy</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-6 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.payments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="px-6 py-3 text-xs">{formatDate(pay.paidAt)}</td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-semibold text-slate-900">
                        {pharmacyNameMap.get(pay.pharmacyId) ?? pay.pharmacyId}
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        {pay.pharmacyId}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">{pay.type}</td>
                    <td className="px-4 py-3 text-xs">{pay.method}</td>
                    <td className="px-4 py-3 font-mono text-xs">{pay.reference}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold">
                      {formatINR(pay.amountINR)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Badge tone="green">{pay.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "support" && (
        <Card className="p-6 space-y-4">
          <h2 className="font-bold text-slate-900">
            Support, Billing &amp; DPDP Grievance Tickets
          </h2>
          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{t.subject}</span>
                    <Badge tone="blue">{t.category.replace(/_/g, " ")}</Badge>
                    <Badge
                      tone={
                        t.status === "resolved"
                          ? "green"
                          : t.status === "in_progress"
                          ? "amber"
                          : "red"
                      }
                    >
                      {t.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <select
                    value={t.status}
                    onChange={(e) =>
                      updateTicketStatus(
                        t.id,
                        e.target.value as "open" | "in_progress" | "resolved"
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <p className="text-xs text-slate-700 whitespace-pre-wrap">{t.message}</p>
                <div className="text-[11px] text-slate-500">
                  {t.name} ({t.email}) {t.phone ? `• ${t.phone}` : ""}{" "}
                  {t.pharmacySlug ? `• /${t.pharmacySlug}` : ""} •{" "}
                  {formatDateTime(t.createdAt)} • Ref: {t.id}
                </div>
              </div>
            ))}
            {tickets.length === 0 && (
              <p className="text-sm text-slate-500">
                No support or grievance tickets submitted yet.
              </p>
            )}
          </div>
        </Card>
      )}

      {tab === "audit" && (
        <Card className="p-6">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-slate-600" />
            Platform Audit Logs
          </h2>
          <div className="space-y-2.5 text-xs">
            {data.auditLogs.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-2.5"
              >
                <div>
                  <span className="font-mono font-bold text-slate-900 mr-2">
                    {a.action}
                  </span>
                  <span className="text-slate-700">{a.details}</span>
                </div>
                <span className="text-slate-500">
                  {a.actorName} ({a.actorRole}) • {formatDateTime(a.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Broadcast Announcement Modal */}
      {broadcastOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]">
          <Card className="w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h2 className="font-bold text-slate-900">
                  Broadcast Announcement
                </h2>
                <p className="text-xs text-slate-500">
                  Sent to all registered pharmacy dashboards.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBroadcastOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={sendBroadcast} className="space-y-4">
              <div>
                <Label>Notification Type</Label>
                <Select
                  value={broadcastType}
                  onChange={(e) =>
                    setBroadcastType(
                      e.target.value as "weekly_reminder" | "licence_alert" | "system"
                    )
                  }
                >
                  <option value="system">System Announcement</option>
                  <option value="weekly_reminder">Weekly Stock Reminder</option>
                  <option value="licence_alert">Licence Compliance Alert</option>
                </Select>
              </div>
              <div>
                <Label>Title</Label>
                <Input
                  required
                  minLength={3}
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="e.g. UP FSDA Weekly Stock Reminder"
                />
              </div>
              <div>
                <Label>Message</Label>
                <Textarea
                  required
                  minLength={5}
                  rows={3}
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="Write the message shown in every pharmacy's notification center…"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setBroadcastOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Send to All Pharmacies</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Manage Subscription Plan Modal */}
      {planTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]">
          <Card className="w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h2 className="font-bold text-slate-900">Manage Subscription Plan</h2>
                <p className="text-xs text-slate-500">{planTarget.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setPlanTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <Label>Select Commercial Plan</Label>
                <Select
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value as PlanTier)}
                >
                  {(["basic", "professional", "premium"] as const).map((tier) => (
                    <option key={tier} value={tier}>
                      {PLAN_CATALOG[tier].name} —{" "}
                      {formatINR(PLAN_CATALOG[tier].priceINR)}/mo
                    </option>
                  ))}
                </Select>
              </div>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-brand-700"
                  checked={recordPayment}
                  onChange={(e) => setRecordPayment(e.target.checked)}
                />
                <span>Record monthly payment in ledger</span>
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button variant="outline" onClick={() => setPlanTarget(null)}>
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    await updatePharmacy(
                      planTarget.id,
                      { plan: selectedPlan, recordPayment },
                      `Updated ${planTarget.name} to ${PLAN_CATALOG[selectedPlan].name} plan.`
                    );
                    setPlanTarget(null);
                  }}
                >
                  Save Plan
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
