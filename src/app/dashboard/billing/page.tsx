"use client";

import React, { useEffect, useState } from "react";
import { Bell, CheckCheck, CreditCard } from "lucide-react";
import type { NotificationItem, Payment, Subscription } from "@/lib/types";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function DashboardBillingPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  async function load() {
    const res = await fetch("/api/dashboard/overview");
    const d = await res.json();
    setSubscription(d.subscription);
    setPayments(d.payments || []);
    setNotifications(d.notifications || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id?: string) {
    await fetch("/api/dashboard/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : {}),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Alerts, Reminders &amp; Subscription Plan
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Weekly stock update reminders, licence renewal alerts, and commercial SaaS
          billing records.
        </p>
      </div>

      {/* Notifications */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Bell className="h-4 w-4 text-brand-700" /> Notifications
          </h2>
          <Button size="sm" variant="outline" onClick={() => markRead()}>
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        </div>
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border p-4 text-sm ${
                n.isRead
                  ? "border-slate-200 bg-white"
                  : "border-amber-200 bg-amber-50/70"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">{n.title}</span>
                <div className="flex items-center gap-2">
                  <Badge
                    tone={
                      n.type === "weekly_reminder" || n.type === "licence_alert"
                        ? "amber"
                        : "green"
                    }
                  >
                    {n.type.replace(/_/g, " ")}
                  </Badge>
                  <span className="text-[11px] text-slate-500">
                    {formatDateTime(n.createdAt)}
                  </span>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markRead(n.id)}
                      className="text-[11px] font-semibold text-brand-700 hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-600">{n.message}</p>
            </div>
          ))}
          {notifications.length === 0 && (
            <p className="text-sm text-slate-500">No notifications.</p>
          )}
        </div>
      </Card>

      {/* Subscription + Payment History */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-5">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-brand-700" /> Subscription Plan
          </h2>
          {subscription ? (
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Plan Tier</span>
                <span className="font-bold capitalize text-slate-900">
                  {subscription.plan}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Monthly Commercial Fee</span>
                <span className="font-bold text-brand-700">
                  {formatINR(subscription.monthlyPriceINR)} / mo
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status</span>
                <Badge tone="green">{subscription.status}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Next Renewal</span>
                <span className="font-semibold text-slate-800">
                  {formatDate(subscription.renewsAt)}
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No active subscription.</p>
          )}
          <p className="mt-5 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
            Proposed commercial SaaS fees only — not government-prescribed fees.
          </p>
        </Card>

        <Card className="overflow-hidden lg:col-span-7">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-bold text-slate-900">Payment History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-6 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-3 text-xs">{formatDate(p.paidAt)}</td>
                    <td className="px-4 py-3 text-xs capitalize">{p.type}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {p.reference}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatINR(p.amountINR)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Badge tone="green">{p.status}</Badge>
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-6 text-center text-xs text-slate-500">
                      No payments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
