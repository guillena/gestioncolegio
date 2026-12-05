import { Loader2 } from "lucide-react";

export function PageLoader({ label = "Cargando..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-[1440px] space-y-6 py-4"
    >
      <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-xs">
        <Loader2 className="h-5 w-5 animate-spin text-brand-primary shrink-0" />
        <span className="text-sm font-medium text-[#0F172A]">{label}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-xl border border-[#E2E8F0] bg-white/80 p-5"
          >
            <div className="h-4 w-1/2 rounded bg-slate-200" />
            <div className="mt-3 h-3 w-3/4 rounded bg-slate-100" />
            <div className="mt-2 h-3 w-1/3 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
