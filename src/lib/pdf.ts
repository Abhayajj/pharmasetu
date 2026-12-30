import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import type { PublicPharmacyBundle } from "./public-data";
import { formatDate, formatINR } from "./utils";

function safeText(input: string): string {
  // Replace non-WinAnsi glyphs (like ₹ or em-dash variations) cleanly for StandardFonts
  return (input || "")
    .replace(/₹/g, "Rs. ")
    .replace(/[–—]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .trim();
}

export async function generateCounterPosterPdf(
  bundle: PublicPharmacyBundle,
  publicUrl: string
): Promise<Uint8Array> {
  const { pharmacy, licences, primaryPharmacist } = bundle;

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 portrait
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const brandDark = rgb(0.059, 0.404, 0.306); // #0f674e
  const brandMid = rgb(0.071, 0.506, 0.376); // #128160
  const brandLight = rgb(0.937, 0.984, 0.965); // #effbf6
  const slate900 = rgb(0.059, 0.09, 0.165);
  const slate600 = rgb(0.278, 0.333, 0.412);
  const borderCol = rgb(0.75, 0.86, 0.82);

  // Outer border frame
  page.drawRectangle({
    x: 28,
    y: 28,
    width: width - 56,
    height: height - 56,
    borderColor: brandDark,
    borderWidth: 2.5,
    color: rgb(1, 1, 1),
  });

  // Top Header Band
  page.drawRectangle({
    x: 28,
    y: height - 150,
    width: width - 56,
    height: 122,
    color: brandDark,
  });

  const typeLabel =
    pharmacy.type === "hospital"
      ? "HOSPITAL PHARMACY PUBLIC INFORMATION"
      : "RETAIL PHARMACY PUBLIC INFORMATION";

  const typeWidth = fontBold.widthOfTextAtSize(typeLabel, 10);
  page.drawText(typeLabel, {
    x: (width - typeWidth) / 2,
    y: height - 64,
    size: 10,
    font: fontBold,
    color: rgb(0.69, 0.91, 0.82),
  });

  const nameText = safeText(pharmacy.name).toUpperCase();
  const nameSize = nameText.length > 26 ? 22 : 28;
  const nameWidth = fontBold.widthOfTextAtSize(nameText, nameSize);
  page.drawText(nameText, {
    x: (width - nameWidth) / 2,
    y: height - 102,
    size: nameSize,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  const addrText = safeText(`${pharmacy.address}, ${pharmacy.city} - ${pharmacy.pincode}`);
  const addrClipped = addrText.length > 74 ? `${addrText.slice(0, 71)}...` : addrText;
  const addrWidth = fontRegular.widthOfTextAtSize(addrClipped, 10);
  page.drawText(addrClipped, {
    x: (width - addrWidth) / 2,
    y: height - 128,
    size: 10,
    font: fontRegular,
    color: rgb(0.86, 0.96, 0.92),
  });

  // Call-to-action pill
  const cta = "SCAN TO VIEW PHARMACY INFORMATION & WEEKLY STOCK";
  const ctaWidth = fontBold.widthOfTextAtSize(cta, 11.5);
  page.drawText(cta, {
    x: (width - ctaWidth) / 2,
    y: height - 196,
    size: 11.5,
    font: fontBold,
    color: brandDark,
  });

  // QR Container Box
  const qrBoxSize = 276;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = height - 492;
  page.drawRectangle({
    x: qrBoxX,
    y: qrBoxY,
    width: qrBoxSize,
    height: qrBoxSize,
    color: brandLight,
    borderColor: brandMid,
    borderWidth: 2,
  });

  const qrDataUrl = await QRCode.toDataURL(publicUrl, {
    width: 600,
    margin: 1,
    color: { dark: "#0b1220", light: "#ffffff" },
  });
  const qrBase64 = qrDataUrl.split(",")[1];
  const qrImage = await pdfDoc.embedPng(Buffer.from(qrBase64, "base64"));

  page.drawImage(qrImage, {
    x: qrBoxX + 18,
    y: qrBoxY + 18,
    width: qrBoxSize - 36,
    height: qrBoxSize - 36,
  });

  // Website URL Display Box
  page.drawRectangle({
    x: 64,
    y: qrBoxY - 58,
    width: width - 128,
    height: 40,
    color: rgb(0.96, 0.97, 0.98),
    borderColor: borderCol,
    borderWidth: 1,
  });
  const urlText = safeText(publicUrl);
  const urlSize = urlText.length > 48 ? 10.5 : 13;
  const urlWidth = fontBold.widthOfTextAtSize(urlText, urlSize);
  page.drawText(urlText, {
    x: (width - urlWidth) / 2,
    y: qrBoxY - 43,
    size: urlSize,
    font: fontBold,
    color: slate900,
  });

  // Details Card
  const detailsY = qrBoxY - 228;
  page.drawRectangle({
    x: 56,
    y: detailsY,
    width: width - 112,
    height: 152,
    color: rgb(1, 1, 1),
    borderColor: borderCol,
    borderWidth: 1,
  });

  let cursorY = detailsY + 126;
  const drawRow = (label: string, value: string) => {
    page.drawText(safeText(label), {
      x: 76,
      y: cursorY,
      size: 10,
      font: fontBold,
      color: slate600,
    });
    const cleanVal = safeText(value);
    const valClipped = cleanVal.length > 48 ? `${cleanVal.slice(0, 45)}...` : cleanVal;
    page.drawText(valClipped, {
      x: 235,
      y: cursorY,
      size: 10.5,
      font: fontRegular,
      color: slate900,
    });
    cursorY -= 24;
  };

  drawRow("Licence Holder", pharmacy.licenceHolderName);
  const licenceSummary =
    licences.length > 0
      ? licences.map((l) => `${l.formType.split(" ")[0]} ${l.formType.split(" ")[1] || ""}: ${l.licenceNumber}`).join(" | ")
      : "Update pending";
  drawRow("Drug Licence No.", licenceSummary);
  drawRow(
    "Appointed Pharmacist",
    primaryPharmacist
      ? `${primaryPharmacist.fullName} (${primaryPharmacist.registrationNumber})`
      : "Update pending"
  );
  drawRow("Last Stock Updated", formatDate(pharmacy.lastStockUpdatedAt));
  drawRow(
    "What You Can View",
    pharmacy.type === "hospital"
      ? "Licences, Pharmacist, Weekly Stock & PTR/PTC Prices"
      : "Licences, Pharmacist Details & Weekly Stock Availability"
  );

  // Footer disclaimer
  const footer1 = "Public Counter Display Poster - Powered by PharmaSetu";
  const f1Width = fontBold.widthOfTextAtSize(footer1, 9.5);
  page.drawText(footer1, {
    x: (width - f1Width) / 2,
    y: 72,
    size: 9.5,
    font: fontBold,
    color: brandDark,
  });

  const footer2 =
    "Note: Public information portal only. Does not authorise online medicine sales. Platform checks are not government certification.";
  const f2Width = fontRegular.widthOfTextAtSize(footer2, 7.5);
  page.drawText(footer2, {
    x: (width - f2Width) / 2,
    y: 54,
    size: 7.5,
    font: fontRegular,
    color: slate600,
  });

  return pdfDoc.save();
}

export async function generateStockReportPdf(
  bundle: PublicPharmacyBundle
): Promise<Uint8Array> {
  const { pharmacy, stockRows } = bundle;
  const isHospital = pharmacy.type === "hospital";

  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([841.89, 595.28]); // A4 landscape
  const { width, height } = page.getSize();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const brandDark = rgb(0.059, 0.404, 0.306);
  const slate900 = rgb(0.059, 0.09, 0.165);
  const slate600 = rgb(0.278, 0.333, 0.412);

  const drawHeader = () => {
    page.drawRectangle({
      x: 0,
      y: height - 72,
      width,
      height: 72,
      color: brandDark,
    });
    page.drawText(safeText(`${pharmacy.name} - Public Medicine Stock Report`), {
      x: 36,
      y: height - 34,
      size: 16,
      font: fontBold,
      color: rgb(1, 1, 1),
    });
    page.drawText(
      safeText(
        `${pharmacy.address}, ${pharmacy.city} | Updated: ${formatDate(
          pharmacy.lastStockUpdatedAt
        )} | Total Items: ${stockRows.length}`
      ),
      {
        x: 36,
        y: height - 54,
        size: 9.5,
        font: fontRegular,
        color: rgb(0.84, 0.96, 0.92),
      }
    );
  };

  drawHeader();

  let y = height - 102;
  const columns = isHospital
    ? [
        { label: "Brand", x: 36, max: 20 },
        { label: "Generic / Salt", x: 160, max: 26 },
        { label: "Manufacturer", x: 325, max: 22 },
        { label: "Strength", x: 470, max: 14 },
        { label: "PTR", x: 560, max: 10 },
        { label: "PTC", x: 630, max: 10 },
        { label: "MRP", x: 700, max: 10 },
        { label: "Status", x: 760, max: 12 },
      ]
    : [
        { label: "Medicine / Brand", x: 36, max: 24 },
        { label: "Generic / Salt", x: 200, max: 28 },
        { label: "Manufacturer", x: 390, max: 24 },
        { label: "Strength", x: 550, max: 14 },
        { label: "MRP", x: 650, max: 10 },
        { label: "Availability", x: 725, max: 14 },
      ];

  const drawTableHeader = () => {
    page.drawRectangle({
      x: 30,
      y: y - 6,
      width: width - 60,
      height: 22,
      color: rgb(0.93, 0.96, 0.95),
    });
    for (const col of columns) {
      page.drawText(col.label, {
        x: col.x,
        y,
        size: 9,
        font: fontBold,
        color: brandDark,
      });
    }
    y -= 24;
  };

  drawTableHeader();

  const clip = (s: string, max: number) => {
    const clean = safeText(s);
    return clean.length > max ? `${clean.slice(0, max - 2)}..` : clean;
  };

  if (stockRows.length === 0) {
    page.drawText("No medicine stock items have been published yet.", {
      x: 36,
      y: y - 8,
      size: 10,
      font: fontRegular,
      color: slate600,
    });
  }

  for (const row of stockRows) {
    if (y < 48) {
      page = pdfDoc.addPage([841.89, 595.28]);
      drawHeader();
      y = height - 102;
      drawTableHeader();
    }

    const statusLabel =
      row.availability === "available"
        ? "Available"
        : row.availability === "low_stock"
        ? "Low Stock"
        : "Unavailable";

    if (isHospital) {
      page.drawText(clip(row.brandName, 20), { x: 36, y, size: 8.5, font: fontBold, color: slate900 });
      page.drawText(clip(row.genericName, 26), { x: 160, y, size: 8.5, font: fontRegular, color: slate600 });
      page.drawText(clip(row.manufacturer, 22), { x: 325, y, size: 8.5, font: fontRegular, color: slate600 });
      page.drawText(clip(row.strength, 14), { x: 470, y, size: 8.5, font: fontRegular, color: slate600 });
      page.drawText(row.ptr != null ? safeText(formatINR(row.ptr)) : "-", { x: 560, y, size: 8.5, font: fontBold, color: slate900 });
      page.drawText(row.ptc != null ? safeText(formatINR(row.ptc)) : "-", { x: 630, y, size: 8.5, font: fontBold, color: brandDark });
      page.drawText(safeText(formatINR(row.mrp)), { x: 700, y, size: 8.5, font: fontRegular, color: slate600 });
      page.drawText(statusLabel, { x: 760, y, size: 8.5, font: fontBold, color: slate900 });
    } else {
      page.drawText(clip(row.brandName, 24), { x: 36, y, size: 8.5, font: fontBold, color: slate900 });
      page.drawText(clip(row.genericName, 28), { x: 200, y, size: 8.5, font: fontRegular, color: slate600 });
      page.drawText(clip(row.manufacturer, 24), { x: 390, y, size: 8.5, font: fontRegular, color: slate600 });
      page.drawText(clip(row.strength, 14), { x: 550, y, size: 8.5, font: fontRegular, color: slate600 });
      page.drawText(safeText(formatINR(row.mrp)), { x: 650, y, size: 8.5, font: fontRegular, color: slate900 });
      page.drawText(statusLabel, { x: 725, y, size: 8.5, font: fontBold, color: slate900 });
    }

    page.drawLine({
      start: { x: 30, y: y - 7 },
      end: { x: width - 30, y: y - 7 },
      thickness: 0.5,
      color: rgb(0.9, 0.92, 0.94),
    });
    y -= 20;
  }

  return pdfDoc.save();
}
