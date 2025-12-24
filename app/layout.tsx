import type React from "react";
import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Dancing_Script,
  Great_Vibes,
  Pacifico,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { PDFProvider } from "@/contexts/pdf-context";
import "./globals.css";
import { Footer } from "@/components/footer";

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
  title: "PDF Signature - Firma tus documentos fácilmente",
  description:
    "Sube un PDF, agrega tu firma y descarga el documento firmado. Simple, rápido y sin registro.",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`font-sans antialiased ${_geist.variable} ${_geistMono.variable} ${dancingScript.variable} ${greatVibes.variable} ${pacifico.variable} min-h-screen flex flex-col`}
      >
        <PDFProvider>
          <div className="flex-1">{children}</div>
          <Footer />
        </PDFProvider>
        <Analytics />
      </body>
    </html>
  );
}
