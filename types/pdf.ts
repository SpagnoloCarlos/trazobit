export interface SignatureField {
  id: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  canvasWidth?: number;
  canvasHeight?: number;
}

export interface SignatureData {
  type: "draw" | "upload" | "text";
  data: string; // base64 image or text
}

export interface PDFSession {
  originalFile: File;
  pageImages: string[];
  signatureFields: SignatureField[];
  signature?: SignatureData;
}

export const SIGNATURE_PRESETS = {
  SMALL: { width: 150, height: 60, label: "Pequeña" },
  MEDIUM: { width: 250, height: 100, label: "Mediana" },
  LARGE: { width: 350, height: 140, label: "Grande" },
} as const;
