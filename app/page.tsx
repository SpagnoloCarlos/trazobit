import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Edit, FileSignature, History, Upload } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-16">
        {/* Encabezado */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <FileSignature className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 text-balance">
            Bienvenido a <span className="text-primary">Trazobit</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            La forma más sencilla de firmar tus documentos PDF. Sin registro, rápido y seguro.
          </p>
        </div>

        {/* Botones de llamada a la acción (CTA) */}
        <div className="flex flex-col md:flex-row justify-center gap-4 mb-20">
          <Link href="/subir">
            <Button size="lg" className="text-lg px-8 py-6 w-full md:w-auto">
              Comenzar ahora
              <Upload className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/historial">
            <Button
              variant="outline"
              size="lg"
              className="text-lg px-8 py-6 bg-transparent w-full md:w-auto"
            >
              Ver documentos
              <History className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>

        {/* Características */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card>
            <CardHeader>
              <div
                className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4"
                aria-hidden="true"
              >
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>1. Sube tu PDF</CardTitle>
              <CardDescription>
                Selecciona el documento que necesitas firmar desde tu dispositivo
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div
                className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4"
                aria-hidden="true"
              >
                <Edit className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>2. Agrega tu firma</CardTitle>
              <CardDescription>
                Dibuja, sube una imagen o escribe tu nombre para crear tu firma
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div
                className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4"
                aria-hidden="true"
              >
                <Download className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>3. Descarga firmado</CardTitle>
              <CardDescription>Obtén tu PDF firmado al instante, listo para usar</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Aviso de privacidad */}
        <div className="text-center mt-16 text-sm text-muted-foreground max-w-2xl mx-auto">
          <p className="text-balance">
            Todos los documentos se procesan localmente en tu navegador. No almacenamos ni
            compartimos tus archivos con nadie. Tu privacidad es nuestra prioridad.
          </p>
        </div>
      </div>
    </div>
  );
}
