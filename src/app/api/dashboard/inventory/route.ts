import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { loadStore, mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";

const itemSchema = z.object({
  medicineId: z.string().optional(),
  name: z.string().min(1).max(140),
  brandName: z.string().min(1).max(120),
  genericName: z.string().min(1).max(180),
  manufacturer: z.string().min(1).max(140),
  strength: z.string().min(1).max(60),
  packSize: z.string().max(80).optional().default("Standard Pack"),
  category: z.string().max(80).optional().default("General"),
  availability: z.enum(["available", "low_stock", "unavailable"]),
  quantity: z.coerce.number().min(0).max(1000000),
  mrp: z.coerce.number().min(0).max(1000000),
  // Hospital-only optional fields
  ptr: z.coerce.number().min(0).max(1000000).optional(),
  ptc: z.coerce.number().min(0).max(1000000).optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await loadStore();
  const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }
  const isHospital = pharmacy.type === "hospital";
  const medMap = new Map(
    db.medicines
      .filter((m) => m.pharmacyId === pharmacy.id)
      .map((m) => [m.id, m])
  );
  const hpMap = new Map(
    db.hospitalPricing
      .filter((h) => h.pharmacyId === pharmacy.id)
      .map((h) => [h.medicineId, h])
  );

  const items = db.inventory
    .filter((i) => i.pharmacyId === pharmacy.id)
    .map((inv) => {
      const med = medMap.get(inv.medicineId);
      const hp = hpMap.get(inv.medicineId);
      return {
        inventoryId: inv.id,
        medicineId: inv.medicineId,
        name: med?.name ?? "",
        brandName: med?.brandName ?? "",
        genericName: med?.genericName ?? "",
        manufacturer: med?.manufacturer ?? "",
        strength: med?.strength ?? "",
        packSize: med?.packSize ?? "",
        category: med?.category ?? "General",
        availability: inv.availability,
        quantity: inv.quantity,
        mrp: inv.mrp,
        lastUpdatedAt: inv.lastUpdatedAt,
        ...(isHospital ? { ptr: hp?.ptr ?? 0, ptc: hp?.ptc ?? 0 } : {}),
      };
    })
    .sort((a, b) => a.brandName.localeCompare(b.brandName));

  return NextResponse.json({ pharmacyType: pharmacy.type, items });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = itemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill all required medicine fields." },
      { status: 400 }
    );
  }
  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const result = await mutateStore((db) => {
    const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
    if (!pharmacy) return null;

    const medicineId = createId("med");
    db.medicines.push({
      id: medicineId,
      pharmacyId: pharmacy.id,
      name: data.name,
      brandName: data.brandName,
      genericName: data.genericName,
      manufacturer: data.manufacturer,
      strength: data.strength,
      packSize: data.packSize,
      category: data.category,
      updatedAt: nowIso,
    });

    const inv = {
      id: createId("inv"),
      pharmacyId: pharmacy.id,
      medicineId,
      availability: data.availability,
      quantity: data.quantity,
      mrp: data.mrp,
      lastUpdatedAt: nowIso,
      updatedBy: session.name,
    };
    db.inventory.push(inv);

    if (pharmacy.type === "hospital" && (data.ptr != null || data.ptc != null)) {
      db.hospitalPricing.push({
        id: createId("hp"),
        pharmacyId: pharmacy.id,
        medicineId,
        manufacturer: data.manufacturer,
        brandName: data.brandName,
        genericName: data.genericName,
        ptr: data.ptr ?? 0,
        ptc: data.ptc ?? 0,
        updatedAt: nowIso,
        updatedBy: session.name,
      });
    }

    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: pharmacy.id,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "MEDICINE_ADDED",
      details: `Added ${data.brandName} (${data.strength}).`,
      createdAt: nowIso,
    });

    return { medicineId, inventoryId: inv.id };
  });

  if (!result) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }
  return NextResponse.json(result, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = itemSchema.safeParse(body);
  if (!parsed.success || !parsed.data.medicineId) {
    return NextResponse.json(
      { error: "Invalid medicine update payload." },
      { status: 400 }
    );
  }
  const data = parsed.data;
  const nowIso = new Date().toISOString();

  const ok = await mutateStore((db) => {
    const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
    if (!pharmacy) return false;
    const medIdx = db.medicines.findIndex(
      (m) => m.id === data.medicineId && m.pharmacyId === pharmacy.id
    );
    if (medIdx === -1) return false;

    db.medicines[medIdx] = {
      ...db.medicines[medIdx],
      name: data.name,
      brandName: data.brandName,
      genericName: data.genericName,
      manufacturer: data.manufacturer,
      strength: data.strength,
      packSize: data.packSize,
      category: data.category,
      updatedAt: nowIso,
    };

    const invIdx = db.inventory.findIndex(
      (i) => i.medicineId === data.medicineId && i.pharmacyId === pharmacy.id
    );
    if (invIdx !== -1) {
      db.inventory[invIdx] = {
        ...db.inventory[invIdx],
        availability: data.availability,
        quantity: data.quantity,
        mrp: data.mrp,
        lastUpdatedAt: nowIso,
        updatedBy: session.name,
      };
    }

    if (pharmacy.type === "hospital") {
      const hpIdx = db.hospitalPricing.findIndex(
        (h) => h.medicineId === data.medicineId && h.pharmacyId === pharmacy.id
      );
      if (hpIdx !== -1) {
        db.hospitalPricing[hpIdx] = {
          ...db.hospitalPricing[hpIdx],
          manufacturer: data.manufacturer,
          brandName: data.brandName,
          genericName: data.genericName,
          ptr: data.ptr ?? db.hospitalPricing[hpIdx].ptr,
          ptc: data.ptc ?? db.hospitalPricing[hpIdx].ptc,
          updatedAt: nowIso,
          updatedBy: session.name,
        };
      } else if (data.ptr != null || data.ptc != null) {
        db.hospitalPricing.push({
          id: createId("hp"),
          pharmacyId: pharmacy.id,
          medicineId: data.medicineId!,
          manufacturer: data.manufacturer,
          brandName: data.brandName,
          genericName: data.genericName,
          ptr: data.ptr ?? 0,
          ptc: data.ptc ?? 0,
          updatedAt: nowIso,
          updatedBy: session.name,
        });
      }
    }
    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: pharmacy.id,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "MEDICINE_UPDATED",
      details: `Updated ${data.brandName} (${data.availability}).`,
      createdAt: nowIso,
    });
    return true;
  });

  if (!ok) {
    return NextResponse.json({ error: "Medicine not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const medicineId = req.nextUrl.searchParams.get("medicineId");
  if (!medicineId) {
    return NextResponse.json({ error: "Missing medicineId" }, { status: 400 });
  }
  const removed = await mutateStore((db) => {
    const med = db.medicines.find(
      (m) => m.id === medicineId && m.pharmacyId === session.pharmacyId
    );
    if (!med) return false;
    db.medicines = db.medicines.filter(
      (m) => !(m.id === medicineId && m.pharmacyId === session.pharmacyId)
    );
    db.inventory = db.inventory.filter(
      (i) => !(i.medicineId === medicineId && i.pharmacyId === session.pharmacyId)
    );
    db.hospitalPricing = db.hospitalPricing.filter(
      (h) => !(h.medicineId === medicineId && h.pharmacyId === session.pharmacyId)
    );
    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: session.pharmacyId,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "MEDICINE_REMOVED",
      details: `Removed ${med.brandName} from inventory.`,
      createdAt: new Date().toISOString(),
    });
    return true;
  });
  if (!removed) {
    return NextResponse.json({ error: "Medicine not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
