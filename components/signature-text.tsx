"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useRef, useState } from "react";

interface SignatureTextProps {
  onSignatureChange: (dataUrl: string | null) => void;
}

const FONTS = [
  { name: "Cursive", value: "cursive" },
  { name: "Dancing Script", value: "var(--font-dancing)" },
  { name: "Great Vibes", value: "var(--font-great-vibes)" },
  { name: "Pacifico", value: "var(--font-pacifico)" },
];

const COLORS = [
  { name: "Negro", value: "#000000" },
  { name: "Azul", value: "#0000FF" },
  { name: "Rojo", value: "#FF0000" },
  { name: "Verde", value: "#008000" },
];

export function SignatureText({ onSignatureChange }: SignatureTextProps) {
  const [text, setText] = useState("");
  const [font, setFont] = useState(FONTS[0].value);
  const [color, setColor] = useState(COLORS[0].value);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (text.trim()) {
      generateSignature();
    } else {
      onSignatureChange(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, font, color]);

  const generateSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !text.trim()) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Limpiar lienzo
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Obtener la familia de fuentes de la variable CSS si es necesario
    let fontFamily = font;
    if (font.startsWith("var(")) {
      const variableName = font.match(/var\(([^)]+)\)/)?.[1];
      if (variableName) {
        fontFamily = getComputedStyle(document.body).getPropertyValue(variableName).trim();
      }
    }

    // Establecer fuente
    ctx.font = `48px ${fontFamily || "cursive"}`;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Dibujar texto
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    // Exportar a URL de datos
    onSignatureChange(canvas.toDataURL("image/png"));
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="signature-text">Tu nombre</Label>
        <Input
          id="signature-text"
          placeholder="Escribe tu nombre"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="font-select">Estilo de letra</Label>
        <Select value={font} onValueChange={setFont}>
          <SelectTrigger id="font-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FONTS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Color de firma</Label>
        <div className="flex items-center gap-3">
          {/* Colores preestablecidos */}
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => setColor(c.value)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  color === c.value
                    ? "border-primary ring-2 ring-primary/30 scale-110"
                    : "border-transparent hover:scale-105"
                }`}
                style={{ backgroundColor: c.value }}
                title={c.name}
              />
            ))}
          </div>

          <div className="w-px h-8 bg-border mx-2" />

          {/* Selector personalizado */}
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-10 p-1 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Vista previa */}
      {text && (
        <div className="border-2 border-border rounded-lg bg-white p-6">
          <div className="flex items-center justify-center h-32">
            <span style={{ fontFamily: font, fontSize: "48px", color: color }}>{text}</span>
          </div>
        </div>
      )}

      {/* Lienzo oculto para exportación */}
      <canvas ref={canvasRef} width={600} height={200} className="hidden" />
    </div>
  );
}
