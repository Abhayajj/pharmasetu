import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { loadStore } from "@/lib/store";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  const db = await loadStore();
  const pharmacy = session.pharmacyId
    ? db.pharmacies.find((p) => p.id === session.pharmacyId) ?? null
    : null;
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.sub,
      email: session.email,
      name: session.name,
      role: session.role,
      pharmacyId: session.pharmacyId,
    },
    pharmacy: pharmacy
      ? {
          id: pharmacy.id,
          name: pharmacy.name,
          slug: pharmacy.slug,
          type: pharmacy.type,
          status: pharmacy.status,
        }
      : null,
  });
}
