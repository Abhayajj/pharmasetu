import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSession } from "@/lib/auth";
import { mutateStore } from "@/lib/store";
import type { AvailabilityStatus } from "@/lib/types";
import { createId } from "@/lib/utils";

function normalizeAvailability(raw: unknown): AvailabilityStatus {
  const s = String(raw ?? "").toLowerCase().trim();
  if (s.includes("unavail") || s.includes("out") || s === "no" || s === "0") {
    return "unavailable";
  }
  if (s.includes("low")) {
    return "low_stock";
  }
  return "available";
}

function getField(row: Record<string, unknown>, keys: string[], fallback = ""): string {
  for (const [k, v] of Object.entries(row)) {
    const cleanKey = k.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (keys.some((cand) => cleanKey === cand || (cand.length >= 3 && cleanKey.startsWith(cand)))) {
      const val = String(v ?? "").trim();
      if (val) return val;
    }
  }
  return fallback;
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach an .xlsx or .csv file." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return NextResponse.json({ error: "Uploaded spreadsheet is empty." }, { status: 400 });
    }
    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });

    if (!rows.length) {
      return NextResponse.json(
        { error: "No data rows found in the uploaded file." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    let importedCount = 0;
    let updatedCount = 0;

    const summary = await mutateStore((db) => {
      const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
      if (!pharmacy) return null;
      const isHospital = pharmacy.type === "hospital";

      for (const row of rows.slice(0, 500)) {
        const brandName = getField(row, ["brand", "brandname", "commercialname"]);
        const medicineName = getField(row, ["medicine", "medicinename", "name"], brandName);
        if (!medicineName && !brandName) continue;

        const genericName = getField(row, ["generic", "genericname", "salt"], medicineName);
        const manufacturer = getField(row, ["manufacturer", "company", "pharma"], "—");
        const strength = getField(row, ["strength", "dose", "dosage"], "—");
        const packSize = getField(row, ["packsize", "pack", "unit"], "Standard Pack");
        const category = getField(row, ["category", "type"], "General");
        const mrpRaw = Number(getField(row, ["mrp", "price"], "0"));
        const mrp = Number.isFinite(mrpRaw) && mrpRaw >= 0 ? mrpRaw : 0;
        const qtyRaw = Number(getField(row, ["quantity", "qty", "stock"], "20"));
        const quantity = Number.isFinite(qtyRaw) && qtyRaw >= 0 ? qtyRaw : 0;
        const availRaw = getField(row, ["availability", "status"], quantity === 0 ? "unavailable" : "available");
        const availability = normalizeAvailability(availRaw);

        const ptrRaw = Number(getField(row, ["ptr", "purchaseprice", "pricetoretailer"], "0"));
        const ptcRaw = Number(getField(row, ["ptc", "sellingprice", "pricetoconsumer"], "0"));

        const existingMed = db.medicines.find(
          (m) =>
            m.pharmacyId === pharmacy.id &&
            m.brandName.toLowerCase() === (brandName || medicineName).toLowerCase()
        );

        if (existingMed) {
          existingMed.name = medicineName || brandName;
          existingMed.genericName = genericName;
          existingMed.manufacturer = manufacturer;
          existingMed.strength = strength;
          existingMed.packSize = packSize;
          existingMed.category = category;
          existingMed.updatedAt = nowIso;

          const inv = db.inventory.find(
            (i) => i.pharmacyId === pharmacy.id && i.medicineId === existingMed.id
          );
          if (inv) {
            inv.availability = availability;
            inv.quantity = quantity;
            inv.mrp = mrp;
            inv.lastUpdatedAt = nowIso;
            inv.updatedBy = session.name;
          }
          if (isHospital && (ptrRaw > 0 || ptcRaw > 0)) {
            const hp = db.hospitalPricing.find(
              (h) => h.pharmacyId === pharmacy.id && h.medicineId === existingMed.id
            );
            if (hp) {
              hp.ptr = ptrRaw;
              hp.ptc = ptcRaw;
              hp.manufacturer = manufacturer;
              hp.genericName = genericName;
              hp.updatedAt = nowIso;
              hp.updatedBy = session.name;
            } else {
              db.hospitalPricing.push({
                id: createId("hp"),
                pharmacyId: pharmacy.id,
                medicineId: existingMed.id,
                manufacturer,
                brandName: existingMed.brandName,
                genericName,
                ptr: ptrRaw,
                ptc: ptcRaw,
                updatedAt: nowIso,
                updatedBy: session.name,
              });
            }
          }
          updatedCount++;
        } else {
          const medicineId = createId("med");
          db.medicines.push({
            id: medicineId,
            pharmacyId: pharmacy.id,
            name: medicineName || brandName,
            brandName: brandName || medicineName,
            genericName,
            manufacturer,
            strength,
            packSize,
            category,
            updatedAt: nowIso,
          });
          db.inventory.push({
            id: createId("inv"),
            pharmacyId: pharmacy.id,
            medicineId,
            availability,
            quantity,
            mrp,
            lastUpdatedAt: nowIso,
            updatedBy: session.name,
          });
          if (isHospital && (ptrRaw > 0 || ptcRaw > 0)) {
            db.hospitalPricing.push({
              id: createId("hp"),
              pharmacyId: pharmacy.id,
              medicineId,
              manufacturer,
              brandName: brandName || medicineName,
              genericName,
              ptr: ptrRaw,
              ptc: ptcRaw,
              updatedAt: nowIso,
              updatedBy: session.name,
            });
          }
          importedCount++;
        }
      }

      const allInv = db.inventory.filter((i) => i.pharmacyId === pharmacy.id);
      pharmacy.lastStockUpdatedAt = nowIso;
      pharmacy.updatedAt = nowIso;

      db.stockHistory.push({
        id: createId("sh"),
        pharmacyId: pharmacy.id,
        publishedAt: nowIso,
        updatedBy: session.name,
        totalItems: allInv.length,
        availableItems: allInv.filter((i) => i.availability === "available").length,
        lowStockItems: allInv.filter((i) => i.availability === "low_stock").length,
        unavailableItems: allInv.filter((i) => i.availability === "unavailable").length,
        notes: `Excel/CSV import: ${importedCount} added, ${updatedCount} updated (${file.name}).`,
        status: "published",
        source: "excel_import",
      });

      db.auditLogs.push({
        id: createId("aud"),
        pharmacyId: pharmacy.id,
        actorUserId: session.sub,
        actorName: session.name,
        actorRole: session.role,
        action: "EXCEL_STOCK_IMPORTED",
        details: `Imported ${importedCount} new and updated ${updatedCount} medicines from ${file.name}.`,
        createdAt: nowIso,
      });

      return { importedCount, updatedCount, totalItems: allInv.length };
    });

    if (!summary) {
      return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
    }
    return NextResponse.json(summary);
  } catch {
    return NextResponse.json(
      { error: "Could not parse spreadsheet. Please upload a valid .xlsx or .csv file." },
      { status: 400 }
    );
  }
}
