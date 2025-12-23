"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Plus, ArrowRight } from "lucide-react";
import { usePDF } from "@/contexts/pdf-context";
import { SignatureField as SignatureFieldComponent } from "@/components/signature-field";
import { SignatureField, SIGNATURE_PRESETS } from "@/types/pdf";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Maximize2, Move, MousePointerClick } from "lucide-react";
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

  /* Removed handleAddField - using handleCanvasClick instead */

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Existing fields handle their own clicks with stopPropagation
    // so we can safely handle any click that bubbles up to here

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Default size (Medium)
    const width = 200;
    const height = 80;

    // Center field on click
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
    };

    addSignatureField(newField);
    setSelectedFieldId(newField.id);
  };

  const handleContinue = () => {
    if (session.signatureFields.length === 0) {
      return;
    }
    router.push("/firmar");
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
        <div className="flex items-center justify-between mb-8">
          <Link href="/subir">
            <Button variant="ghost">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Coloca los campos de firma</h1>
          <div className="w-24" />
        </div>

        {/* Instructions */}
        {session.signatureFields.length === 0 && (
          <Alert className="mb-6 max-w-3xl mx-auto">
            <AlertDescription>
              Haz clic en cualquier parte del documento para agregar un campo de
              firma. Luego podrás moverlo y redimensionarlo.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-[1fr,300px] gap-6">
          {/* PDF Viewer */}
          <div className="space-y-4">
            <Card className="p-4">
              <div
                className="relative bg-muted rounded-lg overflow-hidden cursor-crosshair"
                ref={containerRef}
                onClick={handleCanvasClick}
              >
                <img
                  src={session.pageImages[currentPage] || "/placeholder.svg"}
                  alt={`Página ${currentPage + 1}`}
                  className="w-full h-auto"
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
              <div className="flex items-center justify-center gap-4">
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
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="p-6">
              <h2 className="font-semibold mb-4">Campos de firma</h2>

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

                  {/* Presets */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MousePointerClick className="h-4 w-4" />
                      <span>Tamaños rápidos</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {Object.values(SIGNATURE_PRESETS).map((preset) => (
                        <Button
                          key={preset.label}
                          variant="outline"
                          size="sm"
                          className="text-xs px-2"
                          onClick={() =>
                            updateSignatureField(selectedField.id, {
                              width: preset.width,
                              height: preset.height,
                              canvasWidth: containerSize.width,
                              canvasHeight: containerSize.height,
                            })
                          }
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground mb-4">
                    Campos agregados: {session.signatureFields.length}
                  </p>
                  <div className="p-4 border border-dashed rounded-lg text-center text-sm text-muted-foreground mb-4 bg-muted/50">
                    Haz clic en el documento para agregar una firma
                  </div>

                  {session.signatureFields.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground">
                        {session.signatureFields.map((field, idx) => (
                          <div
                            key={field.id}
                            className="py-2 px-3 rounded-md hover:bg-muted cursor-pointer flex items-center justify-between transition-colors"
                            onClick={() => {
                              setCurrentPage(field.page);
                              setSelectedFieldId(field.id);
                            }}
                          >
                            <span>
                              Campo {idx + 1} - Pág {field.page + 1}
                            </span>
                            <ArrowRight className="h-3 w-3 opacity-50" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </Card>

            <Button
              onClick={handleContinue}
              disabled={session.signatureFields.length === 0}
              className="w-full"
              size="lg"
            >
              Continuar
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
