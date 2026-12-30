import React from "react";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { formatDateTime } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function PublicHistoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle) notFound();

  const { pharmacy, stockHistory } = bundle;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Weekly Stock Update History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Chronological record of published stock updates for {pharmacy.name}.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Update Date</th>
                <th className="px-4 py-3.5">Updated By</th>
                <th className="px-4 py-3.5">Source</th>
                <th className="px-4 py-3.5">Item Summary</th>
                <th className="px-4 py-3.5">Notes</th>
                <th className="px-6 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockHistory.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateTime(entry.publishedAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{entry.updatedBy}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500 capitalize">
                    {entry.source.replace(/_/g, " ")}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">
                    <strong>{entry.totalItems}</strong> total ({entry.availableItems}{" "}
                    avail • {entry.lowStockItems} low • {entry.unavailableItems} out)
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 max-w-xs">
                    {entry.notes || "—"}
                  </td>
                  <td className="px-6 py-3.5 text-right">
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
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No published stock updates recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
