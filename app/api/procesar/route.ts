import { type NextRequest, NextResponse } from "next/server"
import { PDFDocument } from "pdf-lib"

interface SignatureField {
  page: number
  x: number
  y: number
  width: number
  height: number
  imageBase64?: string
}

interface ProcessRequest {
  pdfBase64: string
  signatures: SignatureField[]
}

export async function POST(request: NextRequest) {
  try {
    const body: ProcessRequest = await request.json()

    // Validate request
    if (!body.pdfBase64 || !body.signatures || body.signatures.length === 0) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 })
    }

    // Decode base64 PDF
    const pdfBytes = Buffer.from(body.pdfBase64, "base64")

    // Load the PDF
    const pdfDoc = await PDFDocument.load(pdfBytes)
    const pages = pdfDoc.getPages()

    // Process each signature
    for (const signature of body.signatures) {
      // Validate page number
      if (signature.page < 0 || signature.page >= pages.length) {
        console.error(`[v0] Invalid page number: ${signature.page}`)
        continue
      }

      const page = pages[signature.page]
      const pageHeight = page.getHeight()

      // Validate signature image
      if (!signature.imageBase64) {
        console.error("[v0] Missing signature image")
        continue
      }

      // Remove data URL prefix if present
      const base64Data = signature.imageBase64.replace(/^data:image\/\w+;base64,/, "")
      const imageBytes = Buffer.from(base64Data, "base64")

      // Embed the image
      let image
      try {
        // Try PNG first
        image = await pdfDoc.embedPng(imageBytes)
      } catch {
        try {
          // Fallback to JPG
          image = await pdfDoc.embedJpg(imageBytes)
        } catch (error) {
          console.error("[v0] Failed to embed image:", error)
          continue
        }
      }

      // Calculate position (PDF coordinates start from bottom-left)
      const x = signature.x
      const y = pageHeight - signature.y - signature.height

      // Validate coordinates
      if (x < 0 || y < 0 || x + signature.width > page.getWidth() || y + signature.height > pageHeight) {
        console.error("[v0] Signature coordinates out of bounds")
        continue
      }

      // Draw the signature on the page
      page.drawImage(image, {
        x: x,
        y: y,
        width: signature.width,
        height: signature.height,
      })
    }

    // Save the modified PDF
    const signedPdfBytes = await pdfDoc.save()

    // Convert to base64 for response
    const signedPdfBase64 = Buffer.from(signedPdfBytes).toString("base64")

    return NextResponse.json({
      success: true,
      pdfBase64: signedPdfBase64,
    })
  } catch (error) {
    console.error("[v0] Error processing PDF:", error)
    return NextResponse.json({ error: "Error al procesar el PDF" }, { status: 500 })
  }
}
