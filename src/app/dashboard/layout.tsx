import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { loadStore } from "@/lib/store";
import { DashboardShell } from "@/components/dashboard/shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (session.role === "super_admin") {
    redirect("/admin");
  }
  const db = await loadStore();
  const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
  if (!pharmacy) {
    redirect("/login");
  }

  return (
    <DashboardShell
      userName={session.name}
      userEmail={session.email}
      pharmacyName={pharmacy.name}
      pharmacySlug={pharmacy.slug}
      pharmacyType={pharmacy.type}
    >
      {children}
    </DashboardShell>
  );
}
