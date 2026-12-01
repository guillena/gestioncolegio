import type { EstadoAprobacion } from "@/lib/domain/calificaciones";

export function StatusBadge({ estado }: { estado: EstadoAprobacion }) {
  if (estado === "APROBADO") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
        Aprobado
      </span>
    );
  }
  if (estado === "NO_APROBADO") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-medium text-[#92400E]">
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
