"use client";

import type React from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePDF } from "@/contexts/pdf-context";
import { renderPDFPages } from "@/lib/pdf-utils";
import { validateFileSignature } from "@/lib/security-utils";
import { ArrowLeft, FileText, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function SubirPage() {
  const router = useRouter();
  const { setOriginalFile, setPageImages } = usePDF();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);

    // Validaciones
    if (file.type !== "application/pdf") {
      setError("El archivo debe ser un PDF");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("El archivo es demasiado grande. Máximo 10MB");
      return;
    }

    // Validación profunda de la firma del archivo
    const isValidPDF = await validateFileSignature(file, "pdf");
    if (!isValidPDF) {
      setError("El archivo no parece ser un PDF válido (firma inválida)");
      return;
    }

    setLoading(true);

    try {
      // Almacenar el archivo original
      setOriginalFile(file);

      // Renderizar páginas del PDF
      const pages = await renderPDFPages(file);
      setPageImages(pages);

      // Navegar primero a la creación de la firma
      router.push("/firmar");
    } catch (err) {
      console.error("[v0] Error processing PDF:", err);
      setError("Error al procesar el PDF. Intenta con otro archivo.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Botón de volver */}
        <Link href="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver
          </Button>
        </Link>

        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Sube tu documento PDF</CardTitle>
              <CardDescription>Selecciona el archivo PDF que deseas firmar</CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed rounded-lg p-6 md:p-12 text-center transition-colors ${
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {loading ? (
                  <div className="space-y-4">
                    <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                    <p className="text-muted-foreground">Procesando PDF...</p>
                  </div>
                ) : (
                  <>
                    <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg font-medium mb-2">Arrastra tu PDF aquí</p>
                    <p className="text-sm text-muted-foreground mb-6">
                      o haz clic para seleccionar
                    </p>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleChange}
                      className="sr-only" // Cambiado de hidden a sr-only para acceso por teclado
                      id="pdf-upload"
                      disabled={loading}
                    />
                    <label
                      htmlFor="pdf-upload"
                      className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Seleccionar archivo
                    </label>
                    <p className="text-xs text-muted-foreground mt-4">Tamaño máximo: 10MB</p>
                  </>
                )}
              </div>

              {error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
