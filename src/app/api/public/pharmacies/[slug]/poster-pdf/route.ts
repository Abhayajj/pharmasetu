import { NextRequest, NextResponse } from "next/server";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
import { generateCounterPosterPdf } from "@/lib/pdf";
import { getPharmacyDisplayUrl } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle || bundle.pharmacy.status === "suspended") {
    return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  }
  const publicUrl = getPharmacyDisplayUrl(bundle.pharmacy.slug, req.nextUrl.origin);
  const pdfBytes = await generateCounterPosterPdf(bundle, publicUrl);
  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${bundle.pharmacy.slug}-counter-poster.pdf"`,
    },
  });
}
