# PDF Signature SaaS

Un SaaS simple para firmar documentos PDF directamente en el navegador. Sin registro, sin base de datos, completamente privado.

## Características

- Subir documentos PDF (máximo 10MB)
- Colocar campos de firma arrastrables y redimensionables
- Tres métodos de firma:
  - Dibujar con canvas
  - Subir imagen de firma
  - Generar firma desde texto
- Generar PDF firmado usando pdf-lib
- Descargar documento firmado
- Almacenamiento temporal en IndexedDB del navegador

## Tecnologías

- **Frontend**: Next.js 16, TypeScript, TailwindCSS v4, Shadcn UI
- **Backend**: Next.js API Routes, pdf-lib
- **Renderizado PDF**: PDF.js
- **Almacenamiento**: IndexedDB (idb)

## Instalación

1. Clona el repositorio o descarga el ZIP
2. Instala las dependencias:

\`\`\`bash
npm install
\`\`\`

3. Ejecuta el servidor de desarrollo:

\`\`\`bash
npm run dev
\`\`\`

4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador

## Estructura del proyecto

\`\`\`
├── app/
│   ├── page.tsx              # Página de inicio
│   ├── subir/page.tsx        # Subir PDF
│   ├── editor/page.tsx       # Colocar campos de firma
│   ├── firmar/page.tsx       # Capturar firma
│   ├── resultado/page.tsx    # Ver y descargar PDF firmado
│   ├── historial/page.tsx    # Ver PDFs guardados
│   └── api/
│       └── procesar/route.ts # API para generar PDF firmado
├── components/
│   ├── signature-field.tsx   # Campo de firma arrastrable
│   ├── signature-canvas.tsx  # Canvas para dibujar firma
│   ├── signature-upload.tsx  # Subir imagen de firma
│   └── signature-text.tsx    # Generar firma desde texto
├── contexts/
│   └── pdf-context.tsx       # Estado global de la sesión
├── lib/
│   ├── pdf-utils.ts          # Utilidades para PDFs
│   └── pdf-storage.ts        # Funciones de IndexedDB
└── types/
    └── pdf.ts                # Tipos TypeScript
\`\`\`

## Flujo de usuario

1. Usuario sube un PDF en `/subir`
2. PDF se renderiza en `/editor` donde puede colocar campos de firma
3. Usuario captura su firma en `/firmar` (dibujada, imagen o texto)
4. Sistema envía datos a `/api/procesar` que genera el PDF firmado
5. Usuario descarga el PDF en `/resultado`
6. PDF se guarda en IndexedDB para re-descarga

## API

### POST /api/procesar

Genera un PDF firmado insertando las firmas en las coordenadas especificadas.

**Request Body:**

\`\`\`json
{
  "pdfBase64": "base64_encoded_pdf",
  "signatures": [
    {
      "page": 0,
      "x": 120,
      "y": 340,
      "width": 200,
      "height": 80,
      "imageBase64": "base64_encoded_signature_image"
    }
  ]
}
\`\`\`

**Response:**

\`\`\`json
{
  "success": true,
  "pdfBase64": "base64_encoded_signed_pdf"
}
\`\`\`

## Seguridad y Validaciones

- Máximo tamaño de PDF: 10MB
- Solo archivos PDF permitidos
- Máximo tamaño de imagen de firma: 2MB
- Validación de coordenadas dentro de los límites de la página
- Todo el procesamiento se realiza en el navegador (excepto generación final)
- No hay almacenamiento en servidor

## Deploy en Vercel

1. Sube el proyecto a GitHub
2. Importa el repositorio en Vercel
3. Vercel detectará automáticamente Next.js
4. Deploy

No se requieren variables de entorno ni configuraciones adicionales.

## Licencia

MIT
