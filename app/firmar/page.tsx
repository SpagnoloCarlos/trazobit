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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, ArrowRight, Pen, Upload, Type } from "lucide-react";
import { usePDF } from "@/contexts/pdf-context";
import { SignatureCanvas } from "@/components/signature-canvas";
import { SignatureUpload } from "@/components/signature-upload";
import { SignatureText } from "@/components/signature-text";
import Link from "next/link";

export default function FirmarPage() {
  const router = useRouter();
  const { session, addSignature } = usePDF();
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [signatureType, setSignatureType] = useState<
    "draw" | "upload" | "text"
  >("draw");

  useEffect(() => {
    if (!session?.originalFile) {
      router.push("/subir");
    }
  }, [session, router]);

  if (!session?.originalFile) {
    return null;
  }

  const handleContinue = () => {
    if (!signatureData) return;

    addSignature({
      id: crypto.randomUUID(),
      type: signatureType,
      data: signatureData,
      timestamp: Date.now(),
    });

    router.push("/editor");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
          <Link href="/subir">
            <Button variant="ghost">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Cambiar archivo
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Crea tu firma</h1>
          <div className="w-24" />
        </div>

        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Crea tu firma</CardTitle>
              <CardDescription>
                Esta firma estará disponible para usar en el documento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs
                defaultValue="draw"
                onValueChange={(value) => {
                  setSignatureType(value as "draw" | "upload" | "text");
                  setSignatureData(null);
                }}
              >
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="draw">
                    <Pen className="mr-2 h-4 w-4" />
                    Dibujar
                  </TabsTrigger>
                  <TabsTrigger value="upload">
                    <Upload className="mr-2 h-4 w-4" />
                    Subir
                  </TabsTrigger>
                  <TabsTrigger value="text">
                    <Type className="mr-2 h-4 w-4" />
                    Texto
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="draw" className="mt-6">
                  <SignatureCanvas onSignatureChange={setSignatureData} />
                </TabsContent>

                <TabsContent value="upload" className="mt-6">
                  <SignatureUpload onSignatureChange={setSignatureData} />
                </TabsContent>

                <TabsContent value="text" className="mt-6">
                  <SignatureText onSignatureChange={setSignatureData} />
                </TabsContent>
              </Tabs>

              {!signatureData && (
                <Alert className="mt-6">
                  <AlertDescription>
                    {signatureType === "draw" &&
                      "Dibuja tu firma en el área de arriba"}
                    {signatureType === "upload" &&
                      "Sube una imagen de tu firma"}
                    {signatureType === "text" &&
                      "Escribe tu nombre para generar una firma"}
                  </AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleContinue}
                disabled={!signatureData}
                className="w-full mt-6"
                size="lg"
              >
                Continuar al documento
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
