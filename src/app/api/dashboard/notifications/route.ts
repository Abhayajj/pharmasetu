import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = readDb();
  const notifications = db.notifications
    .filter((n) => n.pharmacyId === session.pharmacyId || n.pharmacyId === null)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return NextResponse.json({ notifications });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const id = typeof body?.id === "string" ? body.id : null;

  updateDb((db) => {
    db.notifications.forEach((n) => {
      if (n.pharmacyId === session.pharmacyId && (!id || n.id === id)) {
        n.isRead = true;
      }
    });
  });
  return NextResponse.json({ ok: true });
}
