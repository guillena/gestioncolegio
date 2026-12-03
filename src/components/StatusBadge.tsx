import type { EstadoAprobacion } from "@/lib/domain/calificaciones";

export function StatusBadge({ estado }: { estado: EstadoAprobacion }) {
  if (estado === "APROBADO") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-support-soft px-2.5 py-0.5 text-xs font-medium text-brand-support-text">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-support" aria-hidden="true" />
        Aprobado
      </span>
    );
  }
  if (estado === "NO_APROBADO") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-alert-soft px-2.5 py-0.5 text-xs font-medium text-brand-alert-text">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-alert" aria-hidden="true" />
        No aprobado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
      Sin evaluar
    </span>
  );
}
