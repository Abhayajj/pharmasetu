import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { BUSINESS_CONFIG } from "./business";
import type { Payment, Pharmacy } from "./types";
import { formatDate } from "./utils";

function safeText(input: string): string {
  return (input || "")
    .replace(/₹/g, "Rs. ")
    .replace(/[–—]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .trim();
}

export async function generateInvoicePdf(params: {
  payment: Payment;
  pharmacy: Pharmacy;
}): Promise<Uint8Array> {
  const { payment, pharmacy } = params;
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 portrait
  const { width, height } = page.getSize();
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const brandDark = rgb(0.059, 0.404, 0.306);
  const slate900 = rgb(0.059, 0.09, 0.165);
  const slate600 = rgb(0.278, 0.333, 0.412);
  const borderCol = rgb(0.82, 0.87, 0.89);

  const hasGst = Boolean(BUSINESS_CONFIG.gstin) && (payment.gstAmountINR ?? 0) > 0;
  const docTitle = hasGst ? "TAX INVOICE" : "PAYMENT RECEIPT";

  // Header band
  page.drawRectangle({
    x: 0,
    y: height - 110,
    width,
    height: 110,
    color: brandDark,
  });

  page.drawText(safeText(BUSINESS_CONFIG.brandName), {
    x: 42,
    y: height - 48,
    size: 24,
    font: bold,
    color: rgb(1, 1, 1),
  });
  page.drawText(
    safeText(`${BUSINESS_CONFIG.legalOwnerName} (${BUSINESS_CONFIG.entityType})`),
    { x: 42, y: height - 70, size: 10, font: regular, color: rgb(0.86, 0.96, 0.92) }
  );
  if (BUSINESS_CONFIG.gstin) {
    page.drawText(safeText(`GSTIN: ${BUSINESS_CONFIG.gstin}`), {
      x: 42,
      y: height - 88,
      size: 9.5,
      font: bold,
      color: rgb(1, 1, 1),
    });
  }

  const titleW = bold.widthOfTextAtSize(docTitle, 18);
  page.drawText(docTitle, {
    x: width - 42 - titleW,
    y: height - 52,
    size: 18,
    font: bold,
    color: rgb(1, 1, 1),
  });
  const invLabel = safeText(payment.invoiceNumber || payment.reference);
  const invW = regular.widthOfTextAtSize(invLabel, 10);
  page.drawText(invLabel, {
    x: width - 42 - invW,
    y: height - 72,
    size: 10,
    font: regular,
    color: rgb(0.86, 0.96, 0.92),
  });

  // Bill To & Metadata
  let y = height - 150;
  page.drawText("BILLED TO", { x: 42, y, size: 9, font: bold, color: slate600 });
  page.drawText("INVOICE DETAILS", { x: 340, y, size: 9, font: bold, color: slate600 });
  y -= 18;
  page.drawText(safeText(pharmacy.name), { x: 42, y, size: 12, font: bold, color: slate900 });
  page.drawText(safeText(`Date: ${formatDate(payment.paidAt)}`), {
    x: 340,
    y,
    size: 10,
    font: regular,
    color: slate900,
  });
  y -= 16;
  page.drawText(safeText(pharmacy.licenceHolderName), {
    x: 42,
    y,
    size: 10,
    font: regular,
    color: slate600,
  });
  page.drawText(safeText(`Status: ${payment.status.toUpperCase()}`), {
    x: 340,
    y,
    size: 10,
    font: bold,
    color: brandDark,
  });
  y -= 16;
  const addrClip = safeText(`${pharmacy.address}, ${pharmacy.city}, ${pharmacy.state} - ${pharmacy.pincode}`);
  page.drawText(addrClip.length > 48 ? `${addrClip.slice(0, 45)}...` : addrClip, {
    x: 42,
    y,
    size: 9.5,
    font: regular,
    color: slate600,
  });
  page.drawText(safeText(`Method: ${payment.method}`), {
    x: 340,
    y,
    size: 9.5,
    font: regular,
    color: slate600,
  });
  y -= 16;
  page.drawText(safeText(pharmacy.email), { x: 42, y, size: 9.5, font: regular, color: slate600 });
  page.drawText(safeText(`Ref: ${payment.razorpayPaymentId || payment.reference}`), {
    x: 340,
    y,
    size: 9.5,
    font: regular,
    color: slate600,
  });

  // Table header
  y -= 48;
  page.drawRectangle({
    x: 42,
    y: y - 8,
    width: width - 84,
    height: 26,
    color: rgb(0.93, 0.96, 0.95),
    borderColor: borderCol,
    borderWidth: 1,
  });
  page.drawText("Description", { x: 54, y, size: 10, font: bold, color: brandDark });
  page.drawText("SAC", { x: 350, y, size: 10, font: bold, color: brandDark });
  page.drawText("Amount (INR)", { x: 470, y, size: 10, font: bold, color: brandDark });

  const subtotal = payment.subtotalINR ?? payment.amountINR;
  const gstAmt = payment.gstAmountINR ?? 0;
  const gstRate = payment.gstRatePercent ?? 0;

  y -= 32;
  const itemDesc = payment.includesSetupFee
    ? `PharmaSetu ${payment.plan ? payment.plan.toUpperCase() : "SaaS"} Plan + One-Time Setup Fee`
    : `PharmaSetu ${payment.plan ? payment.plan.toUpperCase() : payment.type.toUpperCase()} Subscription`;
  page.drawText(safeText(itemDesc), { x: 54, y, size: 10.5, font: regular, color: slate900 });
  page.drawText("998314", { x: 350, y, size: 10, font: regular, color: slate600 });
  page.drawText(`Rs. ${subtotal.toFixed(2)}`, { x: 470, y, size: 10.5, font: bold, color: slate900 });

  y -= 24;
  page.drawLine({
    start: { x: 42, y },
    end: { x: width - 42, y },
    thickness: 0.75,
    color: borderCol,
  });

  // Totals
  y -= 26;
  page.drawText("Subtotal", { x: 360, y, size: 10, font: regular, color: slate600 });
  page.drawText(`Rs. ${subtotal.toFixed(2)}`, { x: 470, y, size: 10, font: regular, color: slate900 });

  if (gstRate > 0) {
    y -= 20;
    page.drawText(`GST (${gstRate}%)`, { x: 360, y, size: 10, font: regular, color: slate600 });
    page.drawText(`Rs. ${gstAmt.toFixed(2)}`, { x: 470, y, size: 10, font: regular, color: slate900 });
  }

  y -= 26;
  page.drawRectangle({
    x: 346,
    y: y - 8,
    width: width - 388,
    height: 28,
    color: rgb(0.937, 0.984, 0.965),
    borderColor: brandDark,
    borderWidth: 1,
  });
  page.drawText("TOTAL PAID", { x: 360, y, size: 10.5, font: bold, color: brandDark });
  page.drawText(`Rs. ${payment.amountINR.toFixed(2)}`, {
    x: 470,
    y,
    size: 11,
    font: bold,
    color: brandDark,
  });

  // Notes & Footer
  page.drawText(
    safeText(
      "Note: This is a computer-generated commercial SaaS invoice/receipt. These fees are not government-prescribed fees."
    ),
    { x: 42, y: 92, size: 8.5, font: regular, color: slate600 }
  );
  page.drawText(
    safeText(
      `Support: ${BUSINESS_CONFIG.supportEmail} | Jurisdiction: ${BUSINESS_CONFIG.jurisdictionCity}`
    ),
    { x: 42, y: 74, size: 8.5, font: regular, color: slate600 }
  );
  if (!hasGst) {
    page.drawText(
      safeText(
        "Supplier is currently below the GST registration threshold (or GST not applicable). Update BUSINESS_GSTIN once registered."
      ),
      { x: 42, y: 56, size: 8, font: regular, color: slate600 }
    );
  }

  return pdfDoc.save();
}
