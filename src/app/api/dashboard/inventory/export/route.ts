import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSession } from "@/lib/auth";
import { loadStore } from "@/lib/store";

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

  const rows = db.inventory
    .filter((i) => i.pharmacyId === pharmacy.id)
    .map((inv) => {
      const med = medMap.get(inv.medicineId);
      const hp = hpMap.get(inv.medicineId);
      const base = {
        Medicine: med?.name ?? "",
        Brand: med?.brandName ?? "",
        Generic: med?.genericName ?? "",
        Manufacturer: med?.manufacturer ?? "",
        Strength: med?.strength ?? "",
        PackSize: med?.packSize ?? "",
        Category: med?.category ?? "General",
        MRP: inv.mrp,
        Quantity: inv.quantity,
        Availability:
          inv.availability === "available"
            ? "Available"
            : inv.availability === "low_stock"
            ? "Low Stock"
            : "Unavailable",
      };
      if (isHospital) {
        return {
          ...base,
          PTR: hp?.ptr ?? 0,
          PTC: hp?.ptc ?? 0,
        };
      }
      return base;
    });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(
    rows.length
      ? rows
      : [
          {
            Medicine: "",
            Brand: "",
            Generic: "",
            Manufacturer: "",
            Strength: "",
            PackSize: "",
            Category: "",
            MRP: 0,
            Quantity: 0,
            Availability: "Available",
            ...(isHospital ? { PTR: 0, PTC: 0 } : {}),
          },
        ]
  );
  XLSX.utils.book_append_sheet(wb, ws, "CurrentStock");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${pharmacy.slug}-current-stock.xlsx"`,
    },
  });
}
