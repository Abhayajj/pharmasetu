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
  const isHospital = pharmacy?.type === "hospital";

  const sampleRows = isHospital
    ? [
        {
          Medicine: "Paracetamol Infusion IV",
          Brand: "Kabimol IV",
          Generic: "Paracetamol",
          Manufacturer: "Fresenius Kabi",
          Strength: "1000 mg / 100 ml",
          PackSize: "100 ml Bottle",
          Category: "Critical Care",
          MRP: 120,
          Quantity: 45,
          Availability: "Available",
          PTR: 80,
          PTC: 110,
        },
        {
          Medicine: "Ceftriaxone Injection IP",
          Brand: "Monocef 1g",
          Generic: "Ceftriaxone Sodium",
          Manufacturer: "Aristo Pharmaceuticals",
          Strength: "1 g Vial",
          PackSize: "1 Vial",
          Category: "Antibiotic",
          MRP: 68,
          Quantity: 8,
          Availability: "Low Stock",
          PTR: 42,
          PTC: 58,
        },
      ]
    : [
        {
          Medicine: "Paracetamol Tablets IP",
          Brand: "Dolo-650",
          Generic: "Paracetamol",
          Manufacturer: "Micro Labs Ltd.",
          Strength: "650 mg",
          PackSize: "Strip of 15 Tablets",
          Category: "Fever & Pain Relief",
          MRP: 34.5,
          Quantity: 100,
          Availability: "Available",
        },
        {
          Medicine: "Pantoprazole Tablets",
          Brand: "Pan 40",
          Generic: "Pantoprazole Sodium",
          Manufacturer: "Alkem Laboratories",
          Strength: "40 mg",
          PackSize: "Strip of 15 Tablets",
          Category: "Gastro Care",
          MRP: 155,
          Quantity: 0,
          Availability: "Unavailable",
        },
      ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(sampleRows);
  XLSX.utils.book_append_sheet(wb, ws, "StockList");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="pharmasetu-${
        isHospital ? "hospital-ptr-ptc" : "retail"
      }-stock-template.xlsx"`,
    },
  });
}
