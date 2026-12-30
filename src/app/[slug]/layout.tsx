import React from "react";
import { notFound } from "next/navigation";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { PublicSiteShell } from "@/components/public-site/shell";

export const dynamic = "force-dynamic";

export default async function PublicPharmacyLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle || bundle.pharmacy.status === "suspended") {
    notFound();
  }
  return (
    <PublicSiteShell pharmacy={bundle.pharmacy}>{children}</PublicSiteShell>
  );
}
