# Trazobit

**Trazobit** es una aplicación web moderna para firmar documentos PDF directamente en tu navegador. Combina la precisión del trazo ("Trazo") con la tecnología digital ("Bit").

## 🚀 Características Principales

- **100% Privado**: Todo el procesamiento se realiza localmente en tu navegador. Tus documentos nunca se guardan en nuestros servidores.
- **Interfaz Moderna**: Diseño vibrante con soporte completo para **Modo Oscuro** (Dark Mode).
- **Firma Multiformato**:
  - ✒️ **Dibujar**: Dibuja tu firma con precisión usando el canvas.
  - ⌨️ **Texto**: Genera firmas elegantes con fuentes manuscritas (Dancing Script, Great Vibes, Pacifico).
  - 🖼️ **Imagen**: Sube una foto de tu firma física.
- **Gestión Intuitiva**: Arrastra y suelta campos de firma, redimensiónalos y colócalos exactamente donde los necesitas.
- **Historial Local**: Accede a tus documentos firmados recientemente gracias al almacenamiento en IndexedDB.

## 🛠️ Tecnologías

Este proyecto está construido con un stack moderno y robusto:

- **Frontend**: [Next.js 16](https://nextjs.org/) (App Directory)
- **Lenguaje**: [TypeScript](https://www.typescriptlang.org/)
- **Estilos**: [TailwindCSS v4](https://tailwindcss.com/)
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/) + [Lucide React](https://lucide.dev/)
- **Temas**: `next-themes` para gestión de modo claro/oscuro.
- **Procesamiento PDF**:
  - `pdf-lib`: Manipulación y generación de PDFs.
  - `pdfjs-dist`: Renderizado de PDFs en el cliente.
- **Fuentes**: `next/font` optimizado con Google Fonts.

## 📦 Instalación y Uso Local

1.  **Clonar el repositorio**:

    ```bash
    git clone https://github.com/tu-usuario/trazobit.git
    cd trazobit
    ```

2.  **Instalar dependencias**:

    ```bash
    npm install
    # o
    pnpm install
    ```

3.  **Iniciar servidor de desarrollo**:

    ```bash
    npm run dev
    # o
    pnpm dev
    ```

4.  Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📂 Estructura del Proyecto

```
├── app/
│   ├── layout.tsx            # Layout principal con Header/Footer
│   ├── page.tsx              # Landing page
│   ├── subir/                # Carga de archivos
│   ├── editor/               # Editor visual de PDF
│   ├── firmar/               # Creación de firmas
│   └── resultado/            # Descarga final
├── components/
│   ├── header.tsx            # Barra de navegación con Toggle de Tema
│   ├── footer.tsx            # Pie de página con créditos
│   ├── mode-toggle.tsx       # Switch Claro/Oscuro
│   └── signature-*.tsx       # Componentes de firma
├── lib/
│   ├── pdf-utils.ts          # Lógica de manipulación PDF
│   └── pdf-storage.ts        # Persistencia en IndexedDB
└── public/
    └── icon.svg              # Logo Trazobit
```

## 🔒 Privacidad y Seguridad

Trazobit está diseñado con la privacidad como prioridad:

- No hay base de datos de usuarios.
- Los archivos PDF nunca salen de tu dispositivo para almacenamiento permanente.
- El procesamiento de firma se realiza mediante llamadas API stateless o directamente en el cliente.

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Si tienes ideas para mejorar Trazobit, por favor:

1.  Abre un **Issue** para discutir lo que te gustaría cambiar.
2.  Haz un **Fork** del repositorio.
3.  Crea una **Pull Request** con tus mejoras.

Cualquier feedback es apreciado para hacer de esta herramienta algo mejor para todos.

## 👤 Créditos

Desarrollado por [Carlos Andrés Spagnolo](https://carlos-spagnolo.vercel.app/).

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.
