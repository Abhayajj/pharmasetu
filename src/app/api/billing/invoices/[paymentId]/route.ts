import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { generateInvoicePdf } from "@/lib/invoice-pdf";
import { loadStore } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { paymentId } = await context.params;
  const db = await loadStore();
  const payment = db.payments.find((p) => p.id === paymentId);
  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  if (
    session.role !== "super_admin" &&
    payment.pharmacyId !== session.pharmacyId
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const pharmacy = db.pharmacies.find((p) => p.id === payment.pharmacyId);
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }

  const pdfBytes = await generateInvoicePdf({ payment, pharmacy });
  const filename = `${(payment.invoiceNumber || payment.reference).replace(/[^a-zA-Z0-9-_]/g, "_")}.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
