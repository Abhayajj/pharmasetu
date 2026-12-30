import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { loadStore, mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";
import { isSafeImageUrl } from "@/lib/validation";

const pharmacistSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().min(2).max(120),
  registrationNumber: z.string().min(3).max(60),
  councilName: z.string().min(2).max(120).default("Uttar Pradesh State Pharmacy Council"),
  qualification: z.string().min(2).max(80),
  designation: z.string().min(2).max(100),
  photoUrl: z
    .string()
    .max(2500000)
    .optional()
    .default("")
    .refine((v) => isSafeImageUrl(v), "Invalid pharmacist image format or size."),
  photoConsentGiven: z.boolean(),
  privateCertificateRef: z.string().max(200).optional().default(""),
});

export async function GET() {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await loadStore();
  const pharmacists = db.pharmacists.filter(
    (p) => p.pharmacyId === session.pharmacyId
  );
  return NextResponse.json({ pharmacists });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = pharmacistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid pharmacist details." },
      { status: 400 }
    );
  }
  const nowIso = new Date().toISOString();
  const saved = await mutateStore((db) => {
    const existingIdx = db.pharmacists.findIndex(
      (p) =>
        p.pharmacyId === session.pharmacyId &&
        (parsed.data.id ? p.id === parsed.data.id : p.isPrimary)
    );
    const consentDate = parsed.data.photoConsentGiven ? nowIso : undefined;

    if (existingIdx !== -1) {
      db.pharmacists[existingIdx] = {
        ...db.pharmacists[existingIdx],
        ...parsed.data,
        id: db.pharmacists[existingIdx].id,
        photoConsentDate: parsed.data.photoConsentGiven
          ? consentDate
          : undefined,
        updatedAt: nowIso,
      };
      db.auditLogs.push({
        id: createId("aud"),
        pharmacyId: session.pharmacyId,
        actorUserId: session.sub,
        actorName: session.name,
        actorRole: session.role,
        action: "PHARMACIST_UPDATED",
        details: `Updated appointed pharmacist details: ${parsed.data.fullName} (${parsed.data.registrationNumber}).`,
        createdAt: nowIso,
      });
      return db.pharmacists[existingIdx];
    }

    const created = {
      id: createId("phr"),
      pharmacyId: session.pharmacyId!,
      ...parsed.data,
      photoConsentDate: consentDate,
      verificationStatus: "pending_review" as const,
      isPrimary: true,
      updatedAt: nowIso,
    };
    db.pharmacists.push(created);
    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: session.pharmacyId,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "PHARMACIST_UPDATED",
      details: `Added appointed pharmacist details: ${parsed.data.fullName} (${parsed.data.registrationNumber}).`,
      createdAt: nowIso,
    });
    return created;
  });

  return NextResponse.json({ pharmacist: saved });
}
