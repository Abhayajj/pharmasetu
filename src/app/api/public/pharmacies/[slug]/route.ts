import { NextRequest, NextResponse } from "next/server";
import { getPublicPharmacyBySlug } from "@/lib/public-data";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const bundle = await getPublicPharmacyBySlug(slug);
  if (!bundle || bundle.pharmacy.status === "suspended") {
    return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  }
  return NextResponse.json(bundle);
}
