"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { deletePDF, getAllPDFs } from "@/lib/pdf-storage";
import { createDownloadLink } from "@/lib/pdf-utils";
import { Download, FileText, Home, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface StoredPDF {
  id: string;
  name: string;
  data: Blob;
  timestamp: number;
}

export default function HistorialPage() {
  const [pdfs, setPdfs] = useState<StoredPDF[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPDFs();
  }, []);

  const loadPDFs = async () => {
    setLoading(true);
    try {
      const storedPdfs = await getAllPDFs();
      setPdfs(storedPdfs.sort((a, b) => b.timestamp - a.timestamp));
    } catch (error) {
      console.error("[v0] Error loading PDFs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (pdf: StoredPDF) => {
    createDownloadLink(pdf.data, pdf.name);
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePDF(id);
      setPdfs((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error("[v0] Error deleting PDF:", error);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Documentos firmados</h1>
          <Link href="/">
            <Button variant="outline">
              <Home className="mr-2 h-4 w-4" />
              Inicio
            </Button>
          </Link>
        </div>

        {pdfs.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <Alert>
                <AlertDescription>
                  No hay documentos guardados. Los PDFs firmados se guardan temporalmente en tu
                  navegador.
                </AlertDescription>
              </Alert>
              <div className="flex justify-center mt-6">
                <Link href="/subir">
                  <Button>Firmar un documento</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <p className="text-muted-foreground mb-6">
              {pdfs.length} documento{pdfs.length !== 1 ? "s" : ""} guardado
              {pdfs.length !== 1 ? "s" : ""} temporalmente en tu navegador
            </p>

            <div className="grid gap-4">
              {pdfs.map((pdf) => (
                <Card key={pdf.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{pdf.name}</CardTitle>
                          <CardDescription>{formatDate(pdf.timestamp)}</CardDescription>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleDownload(pdf)}>
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(pdf.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
