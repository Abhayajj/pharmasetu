"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Download,
  FileDown,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { PLAN_CATALOG } from "@/lib/constants";
import type { NotificationItem, Payment, PlanTier, Subscription } from "@/lib/types";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { Badge, Button, Card, Input, Label, Select } from "@/components/ui/primitives";

interface BillingConfig {
  razorpayEnabled: boolean;
  razorpayKeyId: string | null;
  setupFeeINR: number;
  gstRatePercent: number;
  gstRegistered: boolean;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function DashboardBillingPage() {
  const router = useRouter();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [billingConfig, setBillingConfig] = useState<BillingConfig | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<PlanTier>("professional");
  const [billingGstin, setBillingGstin] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteText, setDeleteText] = useState("");
  const [showDeleteBox, setShowDeleteBox] = useState(false);

  async function load() {
    const [ovRes, cfgRes] = await Promise.all([
      fetch("/api/dashboard/overview"),
      fetch("/api/billing/config"),
    ]);
    if (ovRes.ok) {
      const d = await ovRes.json();
      setSubscription(d.subscription);
      setPayments(d.payments || []);
      setNotifications(d.notifications || []);
      if (d.subscription?.plan) setSelectedPlan(d.subscription.plan);
      if (d.subscription?.billingGstin) setBillingGstin(d.subscription.billingGstin);
    }
    if (cfgRes.ok) {
      setBillingConfig(await cfgRes.json());
    }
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

  async function handlePayWithRazorpay() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setError("Could not load Razorpay Checkout SDK. Check your internet connection.");
        return;
      }

      const orderRes = await fetch("/api/billing/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan, billingGstin }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) {
        setError(order.error || "Could not create Razorpay order.");
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency,
        name: "PharmaSetu",
        description: `${PLAN_CATALOG[selectedPlan].name} Plan${
          order.pricing.setupFee > 0 ? " + Setup Fee" : ""
        }`,
        order_id: order.orderId,
        prefill: order.prefill,
        theme: { color: "#0f674e" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/billing/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            setError(verifyData.error || "Payment verification failed.");
            return;
          }
          setMessage(
            `Payment verified! Invoice ${verifyData.payment?.invoiceNumber || ""} is ready to download.`
          );
          load();
        },
      });
      rzp.open();
    } catch {
      setError("Network error while starting payment.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleteText !== "DELETE") {
      setError('Type "DELETE" exactly to confirm permanent account removal.');
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/dashboard/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: deleteText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not delete account.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error while deleting account.");
    } finally {
      setBusy(false);
    }
  }

  const includeSetupFee = !subscription?.setupFeePaid;
  const previewSubtotal =
    PLAN_CATALOG[selectedPlan].priceINR +
    (includeSetupFee ? billingConfig?.setupFeeINR ?? 999 : 0);
  const gstRate = billingConfig?.gstRatePercent ?? 0;
  const previewTotal = previewSubtotal + previewSubtotal * (gstRate / 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Alerts, Billing &amp; Privacy Rights
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Weekly stock update reminders, licence alerts, Razorpay subscription billing,
          PDF invoices, and DPDP Act 2023 data controls.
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

      {/* Subscription Checkout + Payment History */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-5 space-y-5">
          <div>
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-brand-700" /> Subscription Plan
            </h2>
            {subscription && (
              <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3.5 text-sm border border-slate-200/80">
                <div className="flex justify-between">
                  <span className="text-slate-500">Current Tier</span>
                  <span className="font-bold capitalize text-slate-900">
                    {subscription.plan}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <Badge tone={subscription.status === "active" ? "green" : "amber"}>
                    {subscription.status}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Renewal Date</span>
                  <span className="font-semibold text-slate-800">
                    {formatDate(subscription.renewsAt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Setup Fee</span>
                  <span className="font-medium text-slate-700">
                    {subscription.setupFeePaid ? "Paid" : "Due on first payment"}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div>
              <Label>Choose Plan to Pay / Renew</Label>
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
            <div>
              <Label>Your GSTIN (optional, for B2B invoice)</Label>
              <Input
                value={billingGstin}
                onChange={(e) => setBillingGstin(e.target.value.toUpperCase())}
                placeholder="e.g. 09AABCU9603R1ZM"
              />
            </div>

            <div className="rounded-xl bg-brand-50/70 border border-brand-200 p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span>Monthly Plan ({selectedPlan})</span>
                <span className="font-semibold">
                  {formatINR(PLAN_CATALOG[selectedPlan].priceINR)}
                </span>
              </div>
              {includeSetupFee && (
                <div className="flex justify-between">
                  <span>One-time Setup Fee</span>
                  <span className="font-semibold">
                    {formatINR(billingConfig?.setupFeeINR ?? 999)}
                  </span>
                </div>
              )}
              {gstRate > 0 && (
                <div className="flex justify-between">
                  <span>GST ({gstRate}%)</span>
                  <span className="font-semibold">
                    {formatINR(previewSubtotal * (gstRate / 100))}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-brand-200 pt-1.5 font-bold text-brand-900 text-sm">
                <span>Total Payable</span>
                <span>{formatINR(previewTotal)}</span>
              </div>
            </div>

            {billingConfig?.razorpayEnabled ? (
              <Button
                className="w-full h-11"
                disabled={busy}
                onClick={handlePayWithRazorpay}
              >
                <CreditCard className="h-4 w-4" />
                {busy ? "Opening Razorpay…" : `Pay ${formatINR(previewTotal)} with Razorpay`}
              </Button>
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <strong>Razorpay not yet connected:</strong> Add{" "}
                <code className="font-mono">RAZORPAY_KEY_ID</code> and{" "}
                <code className="font-mono">RAZORPAY_KEY_SECRET</code> in Vercel
                Environment Variables to enable live UPI / Card / NetBanking checkout.
              </div>
            )}
          </div>

          <p className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
            Commercial SaaS fees only — not government-prescribed fees. See our{" "}
            <a href="/refund-policy" target="_blank" className="text-brand-700 underline">
              Refund Policy
            </a>
            .
          </p>
        </Card>

        <Card className="overflow-hidden lg:col-span-7">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-bold text-slate-900">Payment History &amp; Invoices</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3">Invoice / Ref</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Status</th>
                  <th className="px-5 py-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 text-xs whitespace-nowrap">
                      {formatDate(p.paidAt)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-mono font-semibold text-slate-800">
                        {p.invoiceNumber || p.reference}
                      </div>
                      <div className="text-[11px] text-slate-500 capitalize">
                        {p.type} • {p.method}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {formatINR(p.amountINR)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Badge
                        tone={
                          p.status === "paid"
                            ? "green"
                            : p.status === "pending"
                            ? "amber"
                            : p.status === "refunded"
                            ? "blue"
                            : "red"
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {p.status === "paid" ? (
                        <a
                          href={`/api/billing/invoices/${p.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          PDF
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-8 text-center text-xs text-slate-500"
                    >
                      No payments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* DPDP Act 2023 Data Rights */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-700" />
              Your Data &amp; Privacy Rights (DPDP Act, 2023)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Export all records stored for your pharmacy or permanently delete your
              account and public website listing.
            </p>
          </div>
          <a
            href="/api/dashboard/export-data"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Download My Data (JSON)
          </a>
        </div>

        <div className="border-t border-slate-100 pt-4">
          {!showDeleteBox ? (
            <Button
              size="sm"
              variant="ghost"
              className="text-red-600 hover:bg-red-50"
              onClick={() => setShowDeleteBox(true)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Pharmacy Account &amp; Public Site
            </Button>
          ) : (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-3">
              <div className="flex items-start gap-2 text-xs text-red-800">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This permanently deletes your owner login, pharmacy public website,
                  licences, pharmacist details, stock inventory, and notifications.
                  Type <strong>DELETE</strong> below to confirm.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  className="max-w-[200px] bg-white"
                  placeholder="Type DELETE"
                  value={deleteText}
                  onChange={(e) => setDeleteText(e.target.value)}
                />
                <Button
                  size="sm"
                  variant="danger"
                  disabled={busy || deleteText !== "DELETE"}
                  onClick={handleDeleteAccount}
                >
                  Permanently Delete
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowDeleteBox(false);
                    setDeleteText("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
