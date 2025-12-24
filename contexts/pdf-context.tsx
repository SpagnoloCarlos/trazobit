"use client";

import type React from "react";
import { createContext, useContext, useState } from "react";
import type { PDFSession, SignatureField, SignatureData } from "@/types/pdf";

interface PDFContextType {
  session: PDFSession | null;
  setOriginalFile: (file: File) => void;
  setPageImages: (images: string[]) => void;
  addSignatureField: (field: SignatureField) => void;
  updateSignatureField: (id: string, updates: Partial<SignatureField>) => void;
  removeSignatureField: (id: string) => void;
  addSignature: (signature: SignatureData) => void;
  removeSignature: (id: string) => void;
  clearSession: () => void;
}

const PDFContext = createContext<PDFContextType | undefined>(undefined);

export function PDFProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<PDFSession | null>(null);

  const setOriginalFile = (file: File) => {
    setSession((prev) => ({
      originalFile: file,
      pageImages: prev?.pageImages || [],
      signatureFields: prev?.signatureFields || [],
      signatures: prev?.signatures || [],
    }));
  };

  const setPageImages = (images: string[]) => {
    setSession((prev) => {
      if (!prev) return null;
      return { ...prev, pageImages: images };
    });
  };

  const addSignatureField = (field: SignatureField) => {
    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        signatureFields: [...prev.signatureFields, field],
      };
    });
  };

  const updateSignatureField = (
    id: string,
    updates: Partial<SignatureField>
  ) => {
    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        signatureFields: prev.signatureFields.map((field) =>
          field.id === id ? { ...field, ...updates } : field
        ),
      };
    });
  };

  const removeSignatureField = (id: string) => {
    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        signatureFields: prev.signatureFields.filter(
          (field) => field.id !== id
        ),
      };
    });
  };

  const addSignature = (signature: SignatureData) => {
    setSession((prev) => {
      if (!prev) return null;
      return { ...prev, signatures: [...prev.signatures, signature] };
    });
  };

  const removeSignature = (id: string) => {
    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        signatures: prev.signatures.filter((s) => s.id !== id),
      };
    });
  };

  const clearSession = () => {
    setSession(null);
  };

  return (
    <PDFContext.Provider
      value={{
        session,
        setOriginalFile,
        setPageImages,
        addSignatureField,
        updateSignatureField,
        removeSignatureField,
        addSignature,
        removeSignature,
        clearSession,
      }}
    >
      {children}
    </PDFContext.Provider>
  );
}

export function usePDF() {
  const context = useContext(PDFContext);
  if (context === undefined) {
    throw new Error("usePDF must be used within a PDFProvider");
  }
  return context;
}
