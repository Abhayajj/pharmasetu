import { NextRequest, NextResponse } from "next/server";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { generateStockReportPdf } from "@/lib/pdf";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle || bundle.pharmacy.status === "suspended") {
    return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  }
  const pdfBytes = await generateStockReportPdf(bundle);
  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${bundle.pharmacy.slug}-stock-report.pdf"`,
    },
  });
}
