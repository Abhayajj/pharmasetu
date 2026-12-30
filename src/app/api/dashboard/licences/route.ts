import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { loadStore, mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";

const licenceSchema = z.object({
  id: z.string().optional(),
  formType: z.string().min(2).max(100),
  licenceNumber: z.string().min(3).max(80),
  holderName: z.string().min(2).max(120),
  issuedDate: z.string().min(4).max(20),
  validUntil: z.string().min(4).max(20),
  licensedAddress: z.string().min(4).max(240),
  status: z.enum(["active", "under_verification", "expiring_soon", "expired"]),
  privateDocRef: z.string().max(200).optional().default(""),
});

export async function GET() {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await loadStore();
  return NextResponse.json({
    licences: db.licences.filter((l) => l.pharmacyId === session.pharmacyId),
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = licenceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid licence details." }, { status: 400 });
  }
  const nowIso = new Date().toISOString();
  const created = await mutateStore((db) => {
    const lic = {
      id: createId("lic"),
      pharmacyId: session.pharmacyId!,
      ...parsed.data,
      verificationStatus: "pending_review" as const,
      updatedAt: nowIso,
    };
    db.licences.push(lic);
    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: session.pharmacyId,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "LICENCE_ADDED",
      details: `Added ${lic.formType}: ${lic.licenceNumber}`,
      createdAt: nowIso,
    });
    return lic;
  });
  return NextResponse.json({ licence: created }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = licenceSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid licence update payload." }, { status: 400 });
  }
  const nowIso = new Date().toISOString();
  const updated = await mutateStore((db) => {
    const idx = db.licences.findIndex(
      (l) => l.id === parsed.data.id && l.pharmacyId === session.pharmacyId
    );
    if (idx === -1) return null;
    db.licences[idx] = {
      ...db.licences[idx],
      ...parsed.data,
      id: db.licences[idx].id,
      updatedAt: nowIso,
    };
    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: session.pharmacyId,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "LICENCE_UPDATED",
      details: `Updated ${db.licences[idx].formType}: ${db.licences[idx].licenceNumber}`,
      createdAt: nowIso,
    });
    return db.licences[idx];
  });
  if (!updated) {
    return NextResponse.json({ error: "Licence not found" }, { status: 404 });
  }
  return NextResponse.json({ licence: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing licence id." }, { status: 400 });
  }
  const removed = await mutateStore((db) => {
    const idx = db.licences.findIndex(
      (l) => l.id === id && l.pharmacyId === session.pharmacyId
    );
    if (idx === -1) return false;
    const [deleted] = db.licences.splice(idx, 1);
    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: session.pharmacyId,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "LICENCE_REMOVED",
      details: `Removed ${deleted.formType}: ${deleted.licenceNumber}`,
      createdAt: new Date().toISOString(),
    });
    return true;
  });
  if (!removed) {
    return NextResponse.json({ error: "Licence not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
