"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export type TooltipIconVariant =
  | "default"
  | "outline-primary"
  | "solid-primary"
  | "active";

export interface TooltipIconButtonProps {
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  href?: string;
  download?: boolean;
  variant?: TooltipIconVariant;
  pressed?: boolean;
  disabled?: boolean;
  testId?: string;
  className?: string;
}

interface TooltipCoords {
  top: number;
  bottom: number;
  centerX: number;
  placeAbove: boolean;
}

const VARIANT_CLASSES: Record<TooltipIconVariant, string> = {
  default:
    "border-[#E2E8F0] bg-white text-[#475569] hover:border-brand-primary hover:text-brand-primary",
  "outline-primary":
    "border-brand-primary bg-white text-brand-primary hover:bg-brand-primary-soft",
  "solid-primary":
    "border-brand-primary bg-brand-primary text-white hover:bg-brand-primary-hover",
  active: "border-brand-primary bg-brand-primary-soft text-brand-primary",
};

export function TooltipIconButton({
  label,
  icon,
  onClick,
  href,
  download,
  variant = "default",
  pressed,
  disabled = false,
  testId,
  className = "",
}: TooltipIconButtonProps) {
  const tooltipId = useId();
  const anchorRef = useRef<HTMLElement | null>(null);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);

  const updateCoords = useCallback(() => {
    const el = anchorRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const estHalf = Math.min(130, Math.max(48, label.length * 3.7 + 14));
    const minX = estHalf + 8;
    const maxX = Math.max(minX, window.innerWidth - estHalf - 8);
    const rawCenter = rect.left + rect.width / 2;
    const centerX = Math.min(Math.max(rawCenter, minX), maxX);
    const placeAbove = rect.top >= 44;
    setCoords({
      top: rect.top,
      bottom: rect.bottom,
      centerX,
      placeAbove,
    });
  }, [label]);

  const show = () => {
    if (disabled) return;
    updateCoords();
  };

  const hide = () => {
    setCoords(null);
  };

  const isOpen = coords !== null;

  useEffect(() => {
    if (!isOpen) return;
    updateCoords();
  }, [label, isOpen, updateCoords]);

  useEffect(() => {
    if (!isOpen) return;
    const handleScrollOrResize = () => {
      const el = anchorRef.current;
      if (!el || !el.isConnected) {
        setCoords(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      if (
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth
      ) {
        setCoords(null);
        return;
      }
      updateCoords();
    };
    window.addEventListener("scroll", handleScrollOrResize, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, {
        capture: true,
      });
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen, updateCoords]);

  const sharedClasses = `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`;

  const iconContent = (
    <span aria-hidden="true" className="inline-flex items-center justify-center">
      {icon}
    </span>
  );

  return (
    <>
      {href ? (
        <a
          ref={(el) => {
            anchorRef.current = el;
          }}
          href={href}
          download={download}
          aria-label={label}
          aria-describedby={coords ? tooltipId : undefined}
          data-testid={testId}
          onClick={onClick}
          onMouseEnter={show}
          onMouseMove={() => {
            if (!isOpen) show();
          }}
          onMouseLeave={hide}
          onFocus={show}
          onBlur={hide}
          onKeyDown={(e) => {
            if (e.key === "Escape") hide();
          }}
          className={sharedClasses}
        >
          {iconContent}
        </a>
      ) : (
        <button
          ref={(el) => {
            anchorRef.current = el;
          }}
          type="button"
          aria-label={label}
          aria-describedby={coords ? tooltipId : undefined}
          aria-pressed={pressed}
          data-testid={testId}
          disabled={disabled}
          onClick={onClick}
          onMouseEnter={show}
          onMouseMove={() => {
            if (!isOpen) show();
          }}
          onMouseLeave={hide}
          onFocus={show}
          onBlur={hide}
          onKeyDown={(e) => {
            if (e.key === "Escape") hide();
          }}
          className={sharedClasses}
        >
          {iconContent}
        </button>
      )}
      {typeof document !== "undefined" &&
        coords &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            data-testid="icon-button-tooltip"
            style={{
              top: coords.placeAbove ? coords.top - 6 : coords.bottom + 6,
              left: coords.centerX,
              transform: coords.placeAbove
                ? "translate(-50%, -100%)"
                : "translate(-50%, 0)",
            }}
            className="pointer-events-none fixed z-50 max-w-[260px] rounded-md bg-[#0F172A] px-2.5 py-1.5 text-center text-xs font-medium text-white shadow-md whitespace-nowrap"
          >
            {label}
          </div>,
          document.body
        )}
    </>
  );
}
