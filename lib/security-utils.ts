/**
 * Utilidades de seguridad para el manejo de archivos
 */

// Firmas de archivos (Magic Numbers)
const MAGIC_NUMBERS = {
  pdf: [0x25, 0x50, 0x44, 0x46], // %PDF
  png: [0x89, 0x50, 0x4e, 0x47], // .PNG
  jpg: [0xff, 0xd8, 0xff], // JPEG
  gif: [0x47, 0x49, 0x46, 0x38], // GIF
};

/**
 * Valida si un archivo tiene la firma (magic numbers) correcta para su tipo esperado.
 */
export async function validateFileSignature(
  file: File,
  expectedType: "pdf" | "image",
): Promise<boolean> {
  const buffer = await file.slice(0, 8).arrayBuffer();
  const uint8 = new Uint8Array(buffer);

  if (expectedType === "pdf") {
    return MAGIC_NUMBERS.pdf.every((byte, i) => uint8[i] === byte);
  }

  if (expectedType === "image") {
    // Para imágenes, permitimos PNG, JPG o GIF
    const isPng = MAGIC_NUMBERS.png.every((byte, i) => uint8[i] === byte);
    const isJpg = MAGIC_NUMBERS.jpg.every((byte, i) => uint8[i] === byte);
    const isGif = MAGIC_NUMBERS.gif.every((byte, i) => uint8[i] === byte);

    // Si es SVG, no tiene magic numbers fijos al principio, validamos que empiece con <svg
    if (file.type === "image/svg+xml") {
      const text = new TextDecoder().decode(uint8);
      return text.toLowerCase().includes("<svg");
    }

    return isPng || isJpg || isGif;
  }

  return false;
}

/**
 * Sanitiza el nombre de un archivo para evitar ataques de inyección de rutas o caracteres ilegales.
 */
export function sanitizeFilename(filename: string): string {
  // Eliminar rutas y caracteres especiales peligrosos
  const basename = filename.split(/[\\/]/).pop() || "archivo_desconocido";
  return basename
    .replace(/[^a-z0-9._-]/gi, "_") // Reemplazar caracteres no alfanuméricos (excepto . _ -) por _
    .replace(/^[.-]+|[.-]+$/g, ""); // No permitir que empiece o termine con . o -
}

/**
 * Sanitización básica de contenido SVG para prevenir XSS.
 * Elimina etiquetas <script> y atributos on* (onclick, onload, etc.)
 */
export async function sanitizeSvg(file: File): Promise<string> {
  const text = await file.text();

  // Una alternativa más robusta sería usar DOMPurify,
  // pero para una solución ligera sin dependencias extras:
  const sanitized = text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "") // Elimina scripts
    .replace(/on\w+="[^"]*"/gi, "") // Elimina atributos de eventos onclick, etc.
    .replace(/on\w+='[^']*'/gi, "")
    .replace(/href="javascript:[^"]*"/gi, 'href="#"') // Elimina javascript: links
    .replace(/base64/gi, ""); // Prevenir incrustración de objetos base64 potencialmente peligrosos si no son necesarios

  return sanitized;
}
