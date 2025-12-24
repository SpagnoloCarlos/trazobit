"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  ArrowRight,
  Move,
  Maximize2,
  Trash2,
  Plus,
} from "lucide-react";
import { usePDF } from "@/contexts/pdf-context";
import { SignatureField as SignatureFieldComponent } from "@/components/signature-field";
import { SignatureField, SIGNATURE_PRESETS } from "@/types/pdf";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export default function EditorPage() {
  const router = useRouter();
  const {
    session,
    addSignatureField,
    updateSignatureField,
    removeSignatureField,
  } = usePDF();
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!session?.originalFile || !session?.pageImages?.length) {
      router.push("/subir");
    }
  }, [session, router]);

  useEffect(() => {
    const updateContainerSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };

    updateContainerSize();
    window.addEventListener("resize", updateContainerSize);
    return () => window.removeEventListener("resize", updateContainerSize);
  }, [session?.pageImages, currentPage]);

  if (!session?.pageImages?.length) {
    return null;
  }

  const handleDragStart = (e: React.DragEvent, signatureId: string) => {
    e.dataTransfer.setData("signatureId", signatureId);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const signatureId = e.dataTransfer.getData("signatureId");
    const signature = session.signatures.find((s) => s.id === signatureId);

    if (!signature || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Default size (Medium)
    const width = 200;
    const height = 100;

    // Center field on drop
    let newX = x - width / 2;
    let newY = y - height / 2;

    // Constrain to bounds
    newX = Math.max(0, Math.min(newX, rect.width - width));
    newY = Math.max(0, Math.min(newY, rect.height - height));

    const newField: SignatureField = {
      id: `field-${Date.now()}`,
      page: currentPage,
      x: newX,
      y: newY,
      width,
      height,
      canvasWidth: rect.width,
      canvasHeight: rect.height,
      signatureData: signature.data,
    };

    addSignatureField(newField);
    setSelectedFieldId(newField.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleContinue = () => {
    if (session.signatureFields.length === 0) {
      return;
    }
    router.push("/resultado");
  };

  const fieldsOnCurrentPage = session.signatureFields.filter(
    (field) => field.page === currentPage
  );
  const selectedField = session.signatureFields.find(
    (f) => f.id === selectedFieldId
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
          <Link href="/firmar">
            <Button variant="ghost">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a firmas
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Coloca tu firma</h1>
          <div className="w-24" />
        </div>

        {/* Instructions */}
        {session.signatureFields.length === 0 && (
          <Alert className="mb-6 max-w-3xl mx-auto">
            <AlertDescription>
              Arrastra una firma del panel lateral y suéltala en el documento
              donde desees firmar.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col lg:flex-row items-start gap-6 relative">
          {/* Sidebar */}
          <div className="w-full lg:w-[300px] shrink-0 lg:sticky lg:top-8 space-y-4">
            <Card className="p-4 lg:p-6  lg:max-h-[calc(100vh-100px)] overflow-y-auto">
              {selectedField ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Editar Campo</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedFieldId(null)}
                      className="h-6 text-xs"
                    >
                      Cerrar
                    </Button>
                  </div>

                  {/* Position Controls */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Move className="h-4 w-4" />
                      <span>Posición (px)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="pos-x" className="text-xs">
                          X
                        </Label>
                        <Input
                          id="pos-x"
                          type="number"
                          value={Math.round(selectedField.x)}
                          onChange={(e) =>
                            updateSignatureField(selectedField.id, {
                              x: Number(e.target.value),
                              canvasWidth: containerSize.width,
                              canvasHeight: containerSize.height,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="pos-y" className="text-xs">
                          Y
                        </Label>
                        <Input
                          id="pos-y"
                          type="number"
                          value={Math.round(selectedField.y)}
                          onChange={(e) =>
                            updateSignatureField(selectedField.id, {
                              y: Number(e.target.value),
                              canvasWidth: containerSize.width,
                              canvasHeight: containerSize.height,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Size Controls */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Maximize2 className="h-4 w-4" />
                      <span>Tamaño (px)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="width" className="text-xs">
                          Ancho
                        </Label>
                        <Input
                          id="width"
                          type="number"
                          value={Math.round(selectedField.width)}
                          onChange={(e) =>
                            updateSignatureField(selectedField.id, {
                              width: Number(e.target.value),
                              canvasWidth: containerSize.width,
                              canvasHeight: containerSize.height,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="height" className="text-xs">
                          Alto
                        </Label>
                        <Input
                          id="height"
                          type="number"
                          value={Math.round(selectedField.height)}
                          onChange={(e) =>
                            updateSignatureField(selectedField.id, {
                              height: Number(e.target.value),
                              canvasWidth: containerSize.width,
                              canvasHeight: containerSize.height,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Delete Button */}
                  <Button
                    variant="destructive"
                    className="w-full mt-4"
                    onClick={() => {
                      removeSignatureField(selectedField.id);
                      setSelectedFieldId(null);
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Eliminar
                  </Button>
                </div>
              ) : (
                <>
                  <h2 className="font-semibold mb-4">Mis Firmas</h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    Arrastra una firma al documento
                  </p>

                  <div className="space-y-3">
                    {session.signatures.map((sig, index) => (
                      <div
                        key={sig.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, sig.id)}
                        className="border rounded-lg p-2 bg-card hover:border-primary cursor-move transition-colors flex flex-col gap-2"
                      >
                        <div className="bg-white rounded border border-dashed p-2 h-20 flex items-center justify-center">
                          <img
                            src={sig.data}
                            alt="Firma"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <div className="text-xs text-muted-foreground text-center">
                          {sig.type === "draw" && "Dibujada"}
                          {sig.type === "upload" && "Subida"}
                          {sig.type === "text" && "Texto"}
                        </div>
                      </div>
                    ))}

                    {session.signatures.length === 0 && (
                      <div className="text-center py-6 text-muted-foreground text-sm border-2 border-dashed rounded-lg">
                        No hay firmas creadas
                      </div>
                    )}
                  </div>

                  <Link href="/firmar" className="block mt-4">
                    <Button variant="outline" className="w-full">
                      <Plus className="mr-2 h-4 w-4" />
                      Crear nueva firma
                    </Button>
                  </Link>
                </>
              )}
            </Card>

            <Button
              onClick={handleContinue}
              disabled={session.signatureFields.length === 0}
              className="hidden lg:flex w-full"
              size="lg"
            >
              Finalizar y Descargar
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {/* PDF Viewer */}
          <div className="flex-1 min-w-0 space-y-4">
            <Card className="p-4 bg-muted/20">
              <div
                className="relative bg-muted rounded-lg shadow-sm w-fit mx-auto"
                ref={containerRef}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <img
                  src={session.pageImages[currentPage] || "/placeholder.svg"}
                  alt={`Página ${currentPage + 1}`}
                  className="max-w-full h-auto"
                  style={{ maxHeight: "none" }} // Ensure image can grow within scroll area
                  onLoad={() => {
                    if (containerRef.current) {
                      setContainerSize({
                        width: containerRef.current.offsetWidth,
                        height: containerRef.current.offsetHeight,
                      });
                    }
                  }}
                />

                {/* Signature fields */}
                {fieldsOnCurrentPage.map((field) => (
                  <SignatureFieldComponent
                    key={field.id}
                    {...field}
                    onUpdate={(id, updates) => {
                      updateSignatureField(id, {
                        ...updates,
                        canvasWidth: containerSize.width,
                        canvasHeight: containerSize.height,
                      });
                    }}
                    onRemove={(id) => {
                      removeSignatureField(id);
                      if (selectedFieldId === id) setSelectedFieldId(null);
                    }}
                    onSelect={setSelectedFieldId}
                    isSelected={selectedFieldId === field.id}
                    containerWidth={containerSize.width}
                    containerHeight={containerSize.height}
                  />
                ))}
              </div>
            </Card>

            {/* Page navigation */}
            {session.pageImages.length > 1 && (
              <div className="flex items-center justify-center gap-4 py-2">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  disabled={currentPage === 0}
                >
                  Anterior
                </Button>
                <span className="text-sm text-muted-foreground">
                  Página {currentPage + 1} de {session.pageImages.length}
                </span>
                <Button
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(session.pageImages.length - 1, p + 1)
                    )
                  }
                  disabled={currentPage === session.pageImages.length - 1}
                >
                  Siguiente
                </Button>
              </div>
            )}

            <Button
              onClick={handleContinue}
              disabled={session.signatureFields.length === 0}
              className="lg:hidden w-full"
              size="lg"
            >
              Finalizar y Descargar
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
