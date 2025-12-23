import { type NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";

interface SignatureField {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  imageBase64?: string;
  canvasWidth?: number;
  canvasHeight?: number;
}

interface ProcessRequest {
  pdfBase64: string;
  signatures: SignatureField[];
}

export async function POST(request: NextRequest) {
  try {
    const body: ProcessRequest = await request.json();

    // Validate request
    if (!body.pdfBase64 || !body.signatures || body.signatures.length === 0) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
    }

    // Decode base64 PDF
    const pdfBytes = Buffer.from(body.pdfBase64, "base64");

    // Load the PDF
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pages = pdfDoc.getPages();

    // Process each signature
    for (const signature of body.signatures) {
      // Validate page number
      if (signature.page < 0 || signature.page >= pages.length) {
        console.error(`[v0] Invalid page number: ${signature.page}`);
        continue;
      }

      const page = pages[signature.page];
      const pageHeight = page.getHeight();

      // Validate signature image
      if (!signature.imageBase64) {
        console.error("[v0] Missing signature image");
        continue;
      }

      // Remove data URL prefix if present
      const base64Data = signature.imageBase64.replace(
        /^data:image\/\w+;base64,/,
        ""
      );
      const imageBytes = Buffer.from(base64Data, "base64");

      // Embed the image
      let image;
      try {
        // Try PNG first
        image = await pdfDoc.embedPng(imageBytes);
      } catch {
        try {
          // Fallback to JPG
          image = await pdfDoc.embedJpg(imageBytes);
        } catch (error) {
          console.error("[v0] Failed to embed image:", error);
          continue;
        }
      }

      // Calculate position (PDF coordinates start from bottom-left)
      // If canvas dimensions provided, scale coordinates
      let x = signature.x;
      let y = signature.y;
      let width = signature.width;
      let height = signature.height;

      if (signature.canvasWidth && signature.canvasHeight) {
        const pageWidth = page.getWidth();
        const pageHeightReal = page.getHeight();

        // Scale factors: (Real PDF size) / (Displayed size)
        const scaleX = pageWidth / signature.canvasWidth;
        const scaleY = pageHeightReal / signature.canvasHeight;

        x = x * scaleX;
        y = y * scaleY;
        width = width * scaleX;
        height = height * scaleY;
      }

      // Convert to PDF coordinates (bottom-left origin)
      const pdfY = pageHeight - y - height;

      // Calculate dimensions to preserve aspect ratio (contain)
      const imgWidth = image.width;
      const imgHeight = image.height;

      const ratioX = width / imgWidth;
      const ratioY = height / imgHeight;
      const scale = Math.min(ratioX, ratioY);

      const drawWidth = imgWidth * scale;
      const drawHeight = imgHeight * scale;

      // Center the image in the box
      const offsetX = (width - drawWidth) / 2;
      const offsetY = (height - drawHeight) / 2;

      // Draw the signature on the page
      page.drawImage(image, {
        x: x + offsetX,
        y: pdfY + offsetY,
        width: drawWidth,
        height: drawHeight,
      });
    }

    // Save the modified PDF
    const signedPdfBytes = await pdfDoc.save();

    // Convert to base64 for response
    const signedPdfBase64 = Buffer.from(signedPdfBytes).toString("base64");

    return NextResponse.json({
      success: true,
      pdfBase64: signedPdfBase64,
    });
  } catch (error) {
    console.error("[v0] Error processing PDF:", error);
    return NextResponse.json(
      { error: "Error al procesar el PDF" },
      { status: 500 }
    );
  }
}
