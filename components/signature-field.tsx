"use client";

import type React from "react";
import { useState, useRef, useEffect } from "react";
import { X, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SignatureFieldProps {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  onUpdate: (
    id: string,
    updates: { x?: number; y?: number; width?: number; height?: number }
  ) => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  isSelected: boolean;
  containerWidth: number;
  containerHeight: number;
  signatureData?: string;
}

export function SignatureField({
  id,
  x,
  y,
  width,
  height,
  onUpdate,
  onRemove,
  onSelect,
  isSelected,
  containerWidth,
  containerHeight,
  signatureData,
}: SignatureFieldProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - dragStartPos.current.x;
        const deltaY = e.clientY - dragStartPos.current.y;

        let newX = x + deltaX;
        let newY = y + deltaY;

        // Constrain to container
        newX = Math.max(0, Math.min(newX, containerWidth - width));
        newY = Math.max(0, Math.min(newY, containerHeight - height));

        onUpdate(id, { x: newX, y: newY });
        dragStartPos.current = { x: e.clientX, y: e.clientY };
      } else if (isResizing) {
        const deltaX = e.clientX - dragStartPos.current.x;
        const deltaY = e.clientY - dragStartPos.current.y;

        let newWidth = width + deltaX;
        let newHeight = height + deltaY;

        // Minimum and maximum sizes
        newWidth = Math.max(100, Math.min(newWidth, containerWidth - x));
        newHeight = Math.max(40, Math.min(newHeight, containerHeight - y));

        onUpdate(id, { width: newWidth, height: newHeight });
        dragStartPos.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [
    isDragging,
    isResizing,
    x,
    y,
    width,
    height,
    containerWidth,
    containerHeight,
    onUpdate,
    id,
  ]);

  const handleDragStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
  };

  return (
    <div
      ref={fieldRef}
      className={`absolute border-2 rounded-md group cursor-move transition-all ${
        isSelected
          ? "border-primary bg-primary/20 shadow-lg ring-2 ring-primary/50"
          : "border-primary bg-primary/10 hover:bg-primary/15"
      }`}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${height}px`,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onMouseDown={handleDragStart}
    >
      {/* Drag handle */}
      <div className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="h-4 w-4 text-primary" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden p-2 pointer-events-none">
        {signatureData ? (
          <img
            src={signatureData || "/placeholder.svg"}
            alt="Firma"
            className="w-full h-full object-contain select-none"
            draggable={false}
          />
        ) : (
          <span className="text-xs font-medium text-primary">Firma aquí</span>
        )}
      </div>

      {/* Dimensions tooltip */}
      {isSelected && (
        <div className="absolute -top-8 left-0 bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium whitespace-nowrap">
          {Math.round(width)} × {Math.round(height)} px
        </div>
      )}

      {/* Remove button */}
      <Button
        variant="destructive"
        size="icon"
        className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(id);
        }}
      >
        <X className="h-3 w-3" />
      </Button>

      {/* Resize handle */}
      <div
        className="absolute bottom-0 right-0 w-4 h-4 bg-primary rounded-tl cursor-nwse-resize opacity-0 group-hover:opacity-100 transition-opacity"
        onMouseDown={handleResizeStart}
      />
    </div>
  );
}
