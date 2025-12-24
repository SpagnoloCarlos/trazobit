// pdfjs-dist se importa dinámicamente para evitar problemas de compilación

export interface SignatureField {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  imageBase64?: string;
}

export async function renderPDFPages(pdfFile: File): Promise<string[]> {
  const pdfjsLib = await import("pdfjs-dist");

  if (typeof window !== "undefined") {
    // Usar unpkg como un CDN confiable para el paquete npm
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@5.4.449/build/pdf.worker.min.mjs`;
  }

  const arrayBuffer = await pdfFile.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1.5 });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) continue;

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({
      canvasContext: context,
      viewport: viewport,
      canvas,
    }).promise;

    pages.push(canvas.toDataURL("image/png"));
  }

  return pages;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]); // Eliminar el prefijo data:*/*;base64,
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function createDownloadLink(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Convierte un contenido SVG (string) a un Data URL de una imagen PNG.
 * Útil para librerías que no soportan SVG directamente.
 */
export async function svgToPng(svgContent: string, scale = 2): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const svgBlob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      // Intentar obtener dimensiones del SVG o usar valores por defecto
      const width = img.width || 500;
      const height = img.height || 200;

      canvas.width = width * scale;
      canvas.height = height * scale;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("No se pudo obtener el contexto del canvas"));
        return;
      }

      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);

      const pngData = canvas.toDataURL("image/png");
      URL.revokeObjectURL(url);
      resolve(pngData);
    };

    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };

    img.src = url;
  });
}
