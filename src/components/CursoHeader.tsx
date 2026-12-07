"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarCheck2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  FileText,
  Loader2,
  NotebookPen,
  Users,
} from "lucide-react";
import { nombreDiaSemana } from "@/lib/domain/ciclo-lectivo";

interface CursoHeaderProps {
  curso: {
    id: string;
    anioEscolar: string;
    division: string;
    materia: string;
    institucion: { nombre: string };
    cicloLectivo: { anio: number };
    docente: { apellido: string; nombre: string } | null;
    horarios: { id: string; diaSemana: number; horaInicio: string; horaFin: string }[];
  };
}

export function CursoHeader({ curso }: CursoHeaderProps) {
  const pathname = usePathname();
  const base = `/cursos/${curso.id}`;
  const [pendingTabHref, setPendingTabHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingTabHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!pendingTabHref) return;
    const timer = window.setTimeout(() => setPendingTabHref(null), 10000);
    return () => window.clearTimeout(timer);
  }, [pendingTabHref]);

  const tabs = [
    { href: `${base}/asistencias`, label: "Asistencias", icon: CalendarCheck2 },
    { href: `${base}/calificaciones`, label: "Calificaciones", icon: ClipboardCheck },
    { href: `${base}/informe-final`, label: "Informe Final", icon: FileText },
    { href: `${base}/notas`, label: "Notas", icon: NotebookPen },
    { href: `${base}/alumnos`, label: "Alumnos", icon: Users },
  ];

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-brand-primary-soft px-2 py-0.5 text-xs font-semibold text-brand-primary tabular-nums">
              Ciclo {curso.cicloLectivo.anio}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#475569]">
              {curso.institucion.nombre}
            </span>
          </div>
          <h1 className="mt-1.5 text-xl font-semibold text-[#0F172A]">
            {curso.anioEscolar} {curso.division} — {curso.materia}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
            <span>
              Docente:{" "}
              <strong className="font-medium text-[#0F172A]">
                {curso.docente
                  ? `${curso.docente.apellido}, ${curso.docente.nombre}`
                  : "Sin asignar"}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5" />
              {curso.horarios.length > 0
                ? curso.horarios
                    .map(
                      (h) =>
                        `${nombreDiaSemana(h.diaSemana)} ${h.horaInicio}–${h.horaFin}`
                    )
                    .join(" · ")
                : "Sin horarios cargados"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={`/api/cursos/${curso.id}/excel`}
            download
            data-testid="btn-descargar-excel"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:border-brand-primary hover:bg-brand-primary-soft/50 hover:text-brand-primary transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4 text-brand-primary" />
            <span>Descargar Excel</span>
          </a>
          <Link
            href="/"
            className="text-sm font-medium text-brand-primary hover:text-brand-primary-hover shrink-0"
          >
            ← Volver al inicio
          </Link>
        </div>
      </div>

      <nav
        aria-label="Secciones del curso"
        className="mt-4 flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-4"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isPending = pendingTabHref === tab.href;
          const active = isPending || (!pendingTabHref && pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              onClick={() => {
                if (!pathname.startsWith(tab.href)) {
                  setPendingTabHref(tab.href);
                }
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-brand-primary text-white"
                  : "bg-brand-bg text-[#475569] hover:bg-slate-200/70 hover:text-[#0F172A]"
              }`}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Icon className="h-4 w-4" />
              )}
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
