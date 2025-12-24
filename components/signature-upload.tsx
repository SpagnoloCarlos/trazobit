"use client";

import type React from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { svgToPng } from "@/lib/pdf-utils";
import { sanitizeSvg, validateFileSignature } from "@/lib/security-utils";
import { Upload, X } from "lucide-react";
import { useState } from "react";

interface SignatureUploadProps {
  onSignatureChange: (dataUrl: string | null) => void;
}

export function SignatureUpload({ onSignatureChange }: SignatureUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];

    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith("image/")) {
      setError("Por favor selecciona una imagen");
      return;
    }

    // Validar tamaño de archivo (máximo 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError("La imagen es demasiado grande. Máximo 2MB");
      return;
    }

    // Validación profunda de la firma del archivo
    const isValidImage = await validateFileSignature(file, "image");
    if (!isValidImage) {
      setError("El archivo no parece ser una imagen válida o está dañado");
      return;
    }

    // Procesar archivo
    if (file.type === "image/svg+xml") {
      try {
        const sanitizedSvg = await sanitizeSvg(file);

        // Convertir SVG a PNG para compatibilidad con el backend
        const pngDataUrl = await svgToPng(sanitizedSvg);

        setPreview(pngDataUrl);
        onSignatureChange(pngDataUrl);
      } catch (err) {
        console.error("Error processing SVG:", err);
        setError("Error al procesar el SVG");
      }
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setPreview(dataUrl);
        onSignatureChange(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onSignatureChange(null);
  };

  return (
    <div className="space-y-4">
      {preview ? (
        <div className="space-y-4">
          <div className="border-2 border-border rounded-lg bg-white p-4 relative">
            <img src={preview || "/placeholder.svg"} alt="Firma" className="max-h-48 mx-auto" />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2"
              onClick={handleRemove}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-sm text-muted-foreground mb-4">Sube una imagen de tu firma</p>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id="signature-upload"
          />
          <label htmlFor="signature-upload">
            <Button asChild>
              <span>Seleccionar imagen</span>
            </Button>
          </label>
          <p className="text-xs text-muted-foreground mt-4">PNG, JPG o SVG - Máximo 2MB</p>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
