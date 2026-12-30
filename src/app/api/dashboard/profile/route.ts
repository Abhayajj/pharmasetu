import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/db";
import { createId } from "@/lib/utils";

const profileSchema = z.object({
  name: z.string().min(2).max(120),
  type: z.enum(["retail", "hospital"]),
  tagline: z.string().max(180).optional().default(""),
  address: z.string().min(4).max(240),
  city: z.string().min(2).max(80),
  district: z.string().min(2).max(80),
  pincode: z.string().regex(/^\d{6}$/),
  phone: z.string().min(8).max(24),
  whatsapp: z.string().max(24).optional().default(""),
  email: z.string().email(),
  openingHours: z.string().min(3).max(120),
  mapsUrl: z.string().max(300).optional().default(""),
  licenceHolderName: z.string().min(2).max(120),
  logoUrl: z.string().max(2500000).optional().default(""),
  shopPhotoUrl: z.string().max(2500000).optional().default(""),
});

export async function GET() {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = readDb();
  const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }
  return NextResponse.json({ pharmacy });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid profile fields.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const updated = updateDb((db) => {
    const idx = db.pharmacies.findIndex((p) => p.id === session.pharmacyId);
    if (idx === -1) return null;
    const nowIso = new Date().toISOString();
    db.pharmacies[idx] = {
      ...db.pharmacies[idx],
      ...parsed.data,
      updatedAt: nowIso,
    };
    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: session.pharmacyId,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "PROFILE_UPDATED",
      details: `Updated pharmacy profile (${parsed.data.type} mode).`,
      createdAt: nowIso,
    });
    return db.pharmacies[idx];
  });

  if (!updated) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }
  return NextResponse.json({ pharmacy: updated });
}
