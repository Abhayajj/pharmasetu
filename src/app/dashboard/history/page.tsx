"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import type { AuditLog, StockHistoryEntry } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

export default function DashboardHistoryPage() {
  const [stockHistory, setStockHistory] = useState<StockHistoryEntry[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    fetch("/api/dashboard/overview")
      .then((r) => r.json())
      .then((d) => {
        setStockHistory(d.stockHistory || []);
        setAuditLogs(d.auditLogs || []);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Update History &amp; Activity Log
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Maintain verifiable historical records of every weekly stock publication and
          profile update.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-bold text-slate-900">Weekly Stock Publications</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Updated By</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-6 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockHistory.map((h) => (
                <tr key={h.id}>
                  <td className="px-6 py-3 font-medium whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateTime(h.publishedAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{h.updatedBy}</td>
                  <td className="px-4 py-3 text-xs capitalize text-slate-500">
                    {h.source.replace(/_/g, " ")}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {h.totalItems} ({h.availableItems} avail)
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{h.notes || "—"}</td>
                  <td className="px-6 py-3 text-right">
                    <Badge tone="green">
                      <CheckCircle2 className="h-3 w-3" /> Published
                    </Badge>
                  </td>
                </tr>
              ))}
              {stockHistory.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-sm text-slate-500"
                  >
                    No weekly stock publications recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-bold text-slate-900 mb-4">Audit Logs</h2>
        <div className="space-y-2.5 text-xs">
          {auditLogs.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-2.5"
            >
              <div>
                <span className="font-mono font-semibold text-brand-800 mr-2">
                  {a.action}
                </span>
                <span className="text-slate-700">{a.details}</span>
              </div>
              <span className="text-slate-500">
                {a.actorName} • {formatDateTime(a.createdAt)}
              </span>
            </div>
          ))}
          {auditLogs.length === 0 && (
            <p className="text-sm text-slate-500">No audit activity recorded yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
