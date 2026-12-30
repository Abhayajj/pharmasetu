import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getPublicPharmacyBySlug } from "@/lib/public-data";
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

  const format = req.nextUrl.searchParams.get("format") || "png";
  const publicUrl = getPharmacyDisplayUrl(bundle.pharmacy.slug, req.nextUrl.origin);

  if (format === "svg") {
    const svg = await QRCode.toString(publicUrl, {
      type: "svg",
      width: 512,
      margin: 2,
      color: { dark: "#0b1220", light: "#ffffff" },
    });
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": `attachment; filename="${bundle.pharmacy.slug}-qr.svg"`,
      },
    });
  }

  const pngBuffer = await QRCode.toBuffer(publicUrl, {
    width: 640,
    margin: 2,
    color: { dark: "#0b1220", light: "#ffffff" },
  });
  return new NextResponse(new Uint8Array(pngBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${bundle.pharmacy.slug}-qr.png"`,
    },
  });
}
