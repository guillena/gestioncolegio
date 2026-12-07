"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface StickyScrollTableProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Envuelve una tabla ancha de escritorio/tablet sin crear un segundo scroll vertical:
 * - La página mantiene un único scroll vertical natural.
 * - Oculta la barra horizontal nativa al final de la tabla y muestra en su lugar
 *   una única barra horizontal sincronizada fija al borde inferior de la ventana
 *   (`sticky bottom-0`) mientras la tabla esté visible y tenga desborde horizontal.
 */
export function StickyScrollTable({
  children,
  className = "",
}: StickyScrollTableProps) {
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const barScrollRef = useRef<HTMLDivElement>(null);
  const syncingSourceRef = useRef<"table" | "bar" | null>(null);

  const [scrollWidth, setScrollWidth] = useState(0);
  const [hasOverflow, setHasOverflow] = useState(false);

  const measure = useCallback(() => {
    const el = tableScrollRef.current;
    if (!el) return;
    const tableEl = el.firstElementChild as HTMLElement | null;
    const nextScrollWidth = Math.max(el.scrollWidth, tableEl?.scrollWidth ?? 0);
    const nextHasOverflow = nextScrollWidth > el.clientWidth + 1;
    setScrollWidth((prev) => (prev === nextScrollWidth ? prev : nextScrollWidth));
    setHasOverflow((prev) => (prev === nextHasOverflow ? prev : nextHasOverflow));
  }, []);

  useEffect(() => {
    const el = tableScrollRef.current;
    if (!el) return;

    measure();
    const rafId = window.requestAnimationFrame(measure);

    const ro = new ResizeObserver(() => {
      measure();
    });
    ro.observe(el);
    if (el.firstElementChild) {
      ro.observe(el.firstElementChild);
    }

    const mo = new MutationObserver(() => {
      if (el.firstElementChild) {
        ro.observe(el.firstElementChild);
      }
      measure();
    });
    mo.observe(el, { childList: true, subtree: true });

    window.addEventListener("resize", measure);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    measure();
  }, [children, measure]);

  useEffect(() => {
    if (!hasOverflow) return;
    const tableEl = tableScrollRef.current;
    const barEl = barScrollRef.current;
    if (tableEl && barEl && barEl.scrollLeft !== tableEl.scrollLeft) {
      barEl.scrollLeft = tableEl.scrollLeft;
    }
  }, [hasOverflow, scrollWidth]);

  const handleTableScroll = () => {
    if (syncingSourceRef.current === "bar") {
      syncingSourceRef.current = null;
      return;
    }
    const tableEl = tableScrollRef.current;
    const barEl = barScrollRef.current;
    if (!tableEl || !barEl) return;
    if (barEl.scrollLeft !== tableEl.scrollLeft) {
      syncingSourceRef.current = "table";
      barEl.scrollLeft = tableEl.scrollLeft;
    }
  };

  const handleBarScroll = () => {
    if (syncingSourceRef.current === "table") {
      syncingSourceRef.current = null;
      return;
    }
    const tableEl = tableScrollRef.current;
    const barEl = barScrollRef.current;
    if (!tableEl || !barEl) return;
    if (tableEl.scrollLeft !== barEl.scrollLeft) {
      syncingSourceRef.current = "bar";
      tableEl.scrollLeft = barEl.scrollLeft;
    }
  };

  return (
    <div className={`hidden md:block ${className}`.trim()}>
      <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
        <div
          ref={tableScrollRef}
          onScroll={handleTableScroll}
          className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {children}
        </div>
      </div>

      {hasOverflow && (
        <div
          data-testid="sticky-horizontal-scrollbar"
          className="sticky bottom-0 z-30 mt-1.5 rounded-lg border border-[#E2E8F0] bg-white/95 px-2 py-1.5 shadow-[0_-2px_8px_rgba(15,23,42,0.08)] backdrop-blur-[2px]"
        >
          <div
            ref={barScrollRef}
            onScroll={handleBarScroll}
            className="sticky-x-scrollbar h-3.5 overflow-x-scroll overflow-y-hidden"
            aria-label="Desplazamiento horizontal de la tabla"
          >
            <div style={{ width: `${scrollWidth}px`, height: "14px" }} />
          </div>
        </div>
      )}
    </div>
  );
}
