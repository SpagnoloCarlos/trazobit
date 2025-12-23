"use client"

import { useState, useEffect, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface SignatureTextProps {
  onSignatureChange: (dataUrl: string | null) => void
}

const FONTS = [
  { name: "Cursive", value: "cursive" },
  { name: "Dancing Script", value: "'Dancing Script', cursive" },
  { name: "Great Vibes", value: "'Great Vibes', cursive" },
  { name: "Pacifico", value: "'Pacifico', cursive" },
]

export function SignatureText({ onSignatureChange }: SignatureTextProps) {
  const [text, setText] = useState("")
  const [font, setFont] = useState(FONTS[0].value)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (text.trim()) {
      generateSignature()
    } else {
      onSignatureChange(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, font])

  const generateSignature = () => {
    const canvas = canvasRef.current
    if (!canvas || !text.trim()) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Set font
    ctx.font = `48px ${font}`
    ctx.fillStyle = "#000000"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    // Draw text
    ctx.fillText(text, canvas.width / 2, canvas.height / 2)

    // Export to data URL
    onSignatureChange(canvas.toDataURL("image/png"))
  }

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

      {/* Preview */}
      {text && (
        <div className="border-2 border-border rounded-lg bg-white p-6">
          <div className="flex items-center justify-center h-32">
            <span style={{ fontFamily: font, fontSize: "48px" }}>{text}</span>
          </div>
        </div>
      )}

      {/* Hidden canvas for export */}
      <canvas ref={canvasRef} width={600} height={200} className="hidden" />
    </div>
  )
}
