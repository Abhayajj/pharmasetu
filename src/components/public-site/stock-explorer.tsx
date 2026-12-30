"use client";

import React, { useMemo, useState } from "react";
import { Download, Hospital, Search } from "lucide-react";
import type { PublicStockRow } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/utils";
import { Badge, Card, Input, Select } from "@/components/ui/primitives";

export function PublicStockExplorer({
  slug,
  isHospital,
  rows,
  lastUpdatedAt,
}: {
  slug: string;
  isHospital: boolean;
  rows: PublicStockRow[];
  lastUpdatedAt?: string;
}) {
  const [query, setQuery] = useState("");
  const [availability, setAvailability] = useState("all");
  const [category, setCategory] = useState("all");

  const categories = useMemo(() => {
    const set = new Set(rows.map((r) => r.category));
    return Array.from(set).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return rows.filter((row) => {
      if (availability !== "all" && row.availability !== availability) return false;
      if (category !== "all" && row.category !== category) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.brandName.toLowerCase().includes(q) ||
        row.genericName.toLowerCase().includes(q) ||
        row.manufacturer.toLowerCase().includes(q)
      );
    });
  }, [rows, query, availability, category]);

  return (
    <div className="space-y-5">
      {isHospital && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Hospital className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-indigo-950 text-sm">
                Hospital Price Transparency Enabled (PTR &amp; PTC)
              </h2>
              <p className="text-xs text-indigo-900/80">
                <strong>PTR</strong> = Price to Retailer (actual purchase price) •{" "}
                <strong>PTC</strong> = Price to Consumer (price charged to the patient).
              </p>
            </div>
          </div>
          <Badge tone="purple">Hospital / In-Patient Disclosure</Badge>
        </div>
      )}

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-6 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              className="pl-9"
              placeholder="Search medicine, brand, generic/salt, or manufacturer…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="low_stock">Low Stock</option>
              <option value="unavailable">Unavailable</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <a
              href={`/api/public/pharmacies/${slug}/stock-pdf`}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export PDF
            </a>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Medicine / Brand</th>
                <th className="px-4 py-3.5">Generic / Salt</th>
                <th className="px-4 py-3.5">Manufacturer</th>
                <th className="px-4 py-3.5">Strength / Pack</th>
                {isHospital && (
                  <>
                    <th className="px-4 py-3.5 text-right bg-indigo-50/70 text-indigo-800">
                      PTR (Purchase)
                    </th>
                    <th className="px-4 py-3.5 text-right bg-indigo-50/70 text-indigo-800">
                      PTC (Patient)
                    </th>
                  </>
                )}
                <th className="px-4 py-3.5 text-right">MRP</th>
                <th className="px-5 py-3.5 text-right">Availability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.inventoryId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-slate-900">{row.brandName}</div>
                    <div className="text-xs text-slate-500">{row.name}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">
                    {row.genericName}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {row.manufacturer}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    <div className="font-medium text-slate-800">{row.strength}</div>
                    <div className="text-slate-500">{row.packSize}</div>
                  </td>
                  {isHospital && (
                    <>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900 bg-indigo-50/30">
                        {row.ptr != null ? formatINR(row.ptr) : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-indigo-700 bg-indigo-50/30">
                        {row.ptc != null ? formatINR(row.ptc) : "—"}
                      </td>
                    </>
                  )}
                  <td className="px-4 py-3.5 text-right text-slate-700 font-medium">
                    {formatINR(row.mrp)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Badge
                      tone={
                        row.availability === "available"
                          ? "green"
                          : row.availability === "low_stock"
                          ? "amber"
                          : "red"
                      }
                    >
                      {row.availability === "available"
                        ? "Available"
                        : row.availability === "low_stock"
                        ? "Low Stock"
                        : "Unavailable"}
                    </Badge>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={isHospital ? 8 : 6}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No medicines match your current search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500 flex flex-wrap justify-between gap-2">
          <span>
            Showing {filtered.length} of {rows.length} medicine(s)
          </span>
          <span>Last updated: {formatDate(lastUpdatedAt)}</span>
        </div>
      </Card>
    </div>
  );
}
