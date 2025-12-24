"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Download, CheckCircle2, Home, Loader2 } from "lucide-react";
import { usePDF } from "@/contexts/pdf-context";
import { fileToBase64, createDownloadLink } from "@/lib/pdf-utils";
import { savePDF } from "@/lib/pdf-storage";

export default function ResultadoPage() {
  const router = useRouter();
  const { session, clearSession } = usePDF();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
  const [signedPdfBlob, setSignedPdfBlob] = useState<Blob | null>(null);
  const [savedToStorage, setSavedToStorage] = useState(false);

  useEffect(() => {
    if (
      !session?.originalFile ||
      !session?.signatures?.length ||
      !session?.signatureFields?.length
    ) {
      router.push("/");
      return;
    }

    generateSignedPDF();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const generateSignedPDF = async () => {
    if (
      !session?.originalFile ||
      !session?.signatures ||
      !session?.signatureFields
    ) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log("[v0] Starting PDF generation...");

      // Convert PDF to base64
      const pdfBase64 = await fileToBase64(session.originalFile);

      // Prepare signatures with image data
      const signatures = session.signatureFields.map((field) => ({
        ...field,
        imageBase64: field.signatureData || session.signatures[0]?.data,
      }));

      console.log(
        "[v0] Sending request to API with",
        signatures.length,
        "signatures"
      );

      // Call API to generate signed PDF
      const response = await fetch("/api/procesar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pdfBase64,
          signatures,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al generar el PDF");
      }

      const data = await response.json();
      console.log("[v0] PDF generated successfully");

      // Convert base64 to Blob
      const binaryString = atob(data.pdfBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: "application/pdf" });

      // Create object URL for preview
      const url = URL.createObjectURL(blob);
      setSignedPdfUrl(url);
      setSignedPdfBlob(blob);

      // Save to IndexedDB
      try {
        const filename = session.originalFile.name.replace(
          ".pdf",
          "_firmado.pdf"
        );
        await savePDF(filename, blob);
        setSavedToStorage(true);
        console.log("[v0] PDF saved to IndexedDB");
      } catch (storageError) {
        console.error("[v0] Error saving to storage:", storageError);
        // Non-critical error, continue anyway
      }
    } catch (err) {
      console.error("[v0] Error generating signed PDF:", err);
      setError(
        err instanceof Error ? err.message : "Error al generar el PDF firmado"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!signedPdfBlob || !session?.originalFile) return;

    const filename = session.originalFile.name.replace(".pdf", "_firmado.pdf");
    createDownloadLink(signedPdfBlob, filename);
  };

  const handleNewDocument = () => {
    if (signedPdfUrl) {
      URL.revokeObjectURL(signedPdfUrl);
    }
    clearSession();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto" />
              <div>
                <h2 className="text-xl font-semibold mb-2">
                  Generando PDF firmado
                </h2>
                <p className="text-sm text-muted-foreground">
                  Por favor espera un momento...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto">
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <div className="flex gap-4 mt-6">
              <Button
                variant="outline"
                onClick={() => router.push("/firmar")}
                className="flex-1"
              >
                Reintentar
              </Button>
              <Button onClick={handleNewDocument} className="flex-1">
                Volver al inicio
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Success message */}
          <div className="text-center mb-8">
            <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">
              PDF firmado correctamente
            </h1>
            <p className="text-muted-foreground">
              Tu documento ha sido firmado y está listo para descargar
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* PDF Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Vista previa</CardTitle>
                <CardDescription>Tu documento firmado</CardDescription>
              </CardHeader>
              <CardContent>
                {signedPdfUrl && (
                  <div className="border rounded-lg overflow-hidden">
                    <iframe
                      src={signedPdfUrl}
                      className="w-full h-96"
                      title="PDF Firmado"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Descargar documento</CardTitle>
                  <CardDescription>
                    Guarda el PDF firmado en tu dispositivo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleDownload} className="w-full" size="lg">
                    <Download className="mr-2 h-5 w-5" />
                    Descargar PDF
                  </Button>
                </CardContent>
              </Card>

              {savedToStorage && (
                <Alert>
                  <AlertDescription>
                    El PDF también se guardó temporalmente en tu navegador para
                    que puedas descargarlo nuevamente si lo necesitas.
                  </AlertDescription>
                </Alert>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Firmar otro documento</CardTitle>
                  <CardDescription>
                    Comienza un nuevo proceso de firma
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={handleNewDocument}
                    variant="outline"
                    className="w-full bg-transparent"
                  >
                    <Home className="mr-2 h-4 w-4" />
                    Volver al inicio
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
