"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Package,
  QrCode,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type {
  Pharmacy,
  StockHistoryEntry,
  Subscription,
  WebsiteReadinessReport,
} from "@/lib/types";
import { formatDate, formatINR } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

interface OverviewData {
  pharmacy: Pharmacy;
  inventoryCount: number;
  stockBreakdown: { name: string; value: number; color: string }[];
  readiness: WebsiteReadinessReport;
  stockHistory: StockHistoryEntry[];
  subscription: Subscription | null;
  notifications: { id: string; isRead: boolean }[];
}

export default function DashboardOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/overview")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          throw new Error(d.error || "Unable to load dashboard overview.");
        }
        setData(d);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Unable to load dashboard overview."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-64 rounded-lg bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="p-6 border-red-200 bg-red-50 text-sm text-red-700">
        {error || "Unable to load dashboard overview. Please sign in again."}
      </Card>
    );
  }

  const { pharmacy, readiness, inventoryCount, stockBreakdown, stockHistory, subscription } =
    data;
  const unreadAlerts = data.notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {pharmacy.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Public URL:{" "}
            <Link
              href={`/${pharmacy.slug}`}
              target="_blank"
              className="font-mono font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
            >
              /{pharmacy.slug} <ExternalLink className="h-3 w-3" />
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/inventory"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800 shadow-sm"
          >
            <Package className="h-4 w-4" />
            Update Weekly Stock
          </Link>
          <Link
            href="/dashboard/qr"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <QrCode className="h-4 w-4" />
            Print Counter QR
          </Link>
        </div>
      </div>

      {/* Weekly Reminder Banner */}
      {readiness.stockOverdue && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <div className="font-bold text-amber-950 text-sm">
                Weekly stock update reminder
              </div>
              <p className="text-xs text-amber-900">
                {readiness.daysSinceStockUpdate === null
                  ? "You have not published your first weekly medicine stock list yet."
                  : `Your public stock list was last updated ${readiness.daysSinceStockUpdate} days ago.`}{" "}
                Publish an update to keep your public website current.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/inventory"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Update Now <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Website Readiness Score
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-brand-700">
              {readiness.score}%
            </span>
            <span className="text-xs text-slate-500">
              ({readiness.completedCount}/{readiness.totalCount} ready)
            </span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${readiness.score}%` }}
            />
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Published Medicines
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {inventoryCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {pharmacy.type === "hospital"
              ? "With PTR / PTC disclosure"
              : "Retail stock disclosure"}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Last Stock Published
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900">
            {formatDate(pharmacy.lastStockUpdatedAt)}
          </div>
          <div className="mt-1 text-xs">
            {readiness.stockOverdue ? (
              <span className="text-amber-700 font-semibold">Refresh due</span>
            ) : (
              <span className="text-emerald-700 font-semibold">Up to date</span>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Current Plan &amp; Alerts
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-lg font-bold capitalize text-slate-900">
              {subscription?.plan ?? "Trial"}
            </span>
            {subscription && (
              <Badge tone="green">{formatINR(subscription.monthlyPriceINR)}/mo</Badge>
            )}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {unreadAlerts} unread alert(s)
          </div>
        </Card>
      </div>

      {/* Website Readiness Checklist + Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Website Readiness Checklist
              </h2>
              <p className="text-xs text-slate-500">
                Self-check of missing website disclosures — not a government compliance
                certificate.
              </p>
            </div>
            <Badge tone={readiness.score === 100 ? "green" : "amber"}>
              {readiness.completedCount}/{readiness.totalCount} Complete
            </Badge>
          </div>
          <div className="divide-y divide-slate-100">
            {readiness.items.map((item) => (
              <div
                key={item.key}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="flex items-start gap-3">
                  {item.complete ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-amber-500 mt-0.5" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {item.label}
                      </span>
                      {item.mandatoryScope === "hospital" && (
                        <Badge tone="purple">Hospital</Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                  </div>
                </div>
                <Link
                  href={item.href}
                  className="shrink-0 text-xs font-semibold text-brand-700 hover:underline mt-1"
                >
                  {item.complete ? "View" : "Fix →"}
                </Link>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
            <ShieldAlert className="h-4 w-4 shrink-0 text-slate-500" />
            <span>
              Internal review status:{" "}
              <strong className="capitalize">
                {pharmacy.verificationStatus.replace(/_/g, " ")}
              </strong>{" "}
              (internal PharmaSetu check only, not UP FSDA certification).
            </span>
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-5">
          <Card className="p-6">
            <h2 className="text-base font-bold text-slate-900">
              Stock Availability Breakdown
            </h2>
            {inventoryCount > 0 ? (
              <div className="h-52 mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stockBreakdown.filter((d) => d.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {stockBreakdown
                        .filter((d) => d.value > 0)
                        .map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mt-6 text-center text-sm text-slate-500">
                Add medicines or import Excel to view breakdown.
              </p>
            )}
            <div className="mt-2 flex justify-center gap-4 text-xs">
              {stockBreakdown.map((b) => (
                <div key={b.name} className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: b.color }}
                  />
                  <span className="text-slate-600">
                    {b.name}: <strong>{b.value}</strong>
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">
                Recent Publications
              </h2>
              <Link
                href="/dashboard/history"
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                All →
              </Link>
            </div>
            <div className="space-y-2.5">
              {stockHistory.slice(0, 3).map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <div className="truncate">
                      <div className="font-semibold text-slate-800">
                        {formatDate(h.publishedAt)}
                      </div>
                      <div className="text-slate-500 truncate">
                        {h.totalItems} items • {h.source.replace(/_/g, " ")}
                      </div>
                    </div>
                  </div>
                  <Badge tone="green">Published</Badge>
                </div>
              ))}
              {stockHistory.length === 0 && (
                <p className="text-xs text-slate-500">No publications yet.</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
