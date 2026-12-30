import React from "react";
import { notFound } from "next/navigation";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { PublicStockExplorer } from "@/components/public-site/stock-explorer";

export const dynamic = "force-dynamic";

export default async function PublicStockPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle) notFound();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {bundle.pharmacy.type === "hospital"
            ? "Medicine Stock & PTR / PTC Price Disclosure"
            : "Public Medicine Stock Information"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Weekly stock availability disclosed by {bundle.pharmacy.name}. Confirm exact
          prescribed stock-table formats with your district Drug Inspector.
        </p>
      </div>
      <PublicStockExplorer
        slug={bundle.pharmacy.slug}
        isHospital={bundle.pharmacy.type === "hospital"}
        rows={bundle.stockRows}
        lastUpdatedAt={bundle.pharmacy.lastStockUpdatedAt}
      />
    </div>
  );
}
