import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PDFProvider } from "@/contexts/pdf-context";
import type { Metadata } from "next";
import { Dancing_Script, Geist, Geist_Mono, Great_Vibes, Pacifico } from "next/font/google";
import type React from "react";
import "./globals.css";

const _geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const _geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-dancing",
  display: "swap",
});

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
});

const pacifico = Pacifico({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pacifico",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Trazobit - Firma Documentos PDF Gratis y Online",
    template: "%s | Trazobit",
  },
  description:
    "Firma documentos PDF online de forma segura, rápida y sin registro. Sube tu archivo, dibuja tu firma y descarga el documento firmado al instante. Privacidad garantizada.",
  metadataBase: new URL("https://trazobit.vercel.app"),
  keywords: [
    "firmar pdf",
    "firma digital",
    "pdf signature",
    "firmar documentos online",
    "firma electrónica gratis",
    "editor pdf",
    "sin registro",
  ],
  authors: [{ name: "Carlos Andrés Spagnolo" }],
  creator: "Carlos Andrés Spagnolo",
  openGraph: {
    title: "Trazobit - Firma Documentos PDF Gratis y Online",
    description:
      "Herramienta gratuita para firmar PDFs directamente en tu navegador. Sin subir archivos a servidores externos.",
    url: "https://trazobit.vercel.app",
    siteName: "Trazobit",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 836,
        height: 260,
        alt: "Trazobit - Tu firma en digital",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trazobit - Firma PDF Online",
    description: "Firma documentos PDF gratis, rápido y seguro sin registro.",
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

import { ThemeProvider } from "@/components/theme-provider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`font-sans antialiased ${_geist.variable} ${_geistMono.variable} ${dancingScript.variable} ${greatVibes.variable} ${pacifico.variable} min-h-screen flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <PDFProvider>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "SoftwareApplication",
                  name: "Trazobit",
                  applicationCategory: "BusinessApplication",
                  operatingSystem: "Web",
                  offers: {
                    "@type": "Offer",
                    price: "0",
                    priceCurrency: "USD",
                  },
                  featureList: "Firmar PDF, Editar PDF, Sin Registro, Seguro",
                  author: {
                    "@type": "Person",
                    name: "Carlos Andrés Spagnolo",
                  },
                }),
              }}
            />
            <Header />
            <div className="flex-1">{children}</div>
            <Footer />
          </PDFProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
