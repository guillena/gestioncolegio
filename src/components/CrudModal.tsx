"use client";

import { useEffect, useId } from "react";
import { X } from "lucide-react";

interface CrudModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  maxWidth?: "md" | "lg" | "2xl" | "4xl";
  children: React.ReactNode;
}

const MAX_WIDTH_CLASS: Record<NonNullable<CrudModalProps["maxWidth"]>, string> = {
  md: "max-w-md",
  lg: "max-w-lg",
  "2xl": "max-w-2xl",
  "4xl": "max-w-4xl",
};

export function CrudModal({
  open,
  title,
  onClose,
  maxWidth = "lg",
  children,
}: CrudModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${MAX_WIDTH_CLASS[maxWidth]} max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xl`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
          <h2 id={titleId} className="text-base font-semibold text-[#0F172A]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            title="Cerrar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
