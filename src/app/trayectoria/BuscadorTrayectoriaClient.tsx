"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import {
  filtrarAlumnosTrayectoria,
  type AlumnoBuscadorTrayectoria,
} from "@/lib/domain/trayectoria";

export function BuscadorTrayectoriaClient({
  alumnos,
  ciclos,
  instituciones,
}: {
  alumnos: AlumnoBuscadorTrayectoria[];
  ciclos: { id: string; label: string; anio: number }[];
  instituciones: { id: string; label: string }[];
}) {
  const initialCicloId =
    ciclos.find((c) => alumnos.some((al) => al.cicloLectivoId === c.id))?.id ??
    ciclos[0]?.id ??
    "";

  const [query, setQuery] = useState("");
  const [filtroCiclo, setFiltroCiclo] = useState<string>(initialCicloId);
  const [filtroInstitucion, setFiltroInstitucion] = useState<string>("");

  const resultados = useMemo(
    () =>
      filtrarAlumnosTrayectoria({
        alumnos,
        query,
        cicloLectivoId: filtroCiclo,
        institucionId: filtroInstitucion,
      }),
    [alumnos, query, filtroCiclo, filtroInstitucion]
  );

  if (alumnos.length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al Inicio
        </Link>

        <div
          data-testid="empty-alumnos-trayectoria"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center space-y-4 shadow-xs"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-[#0F172A]">
              Todavía no hay alumnos cargados
            </h1>
            <p className="text-sm text-[#475569] max-w-md mx-auto">
              Para consultar la <strong>Trayectoria</strong>, primero cargá
              alumnos en alguno de tus cursos.
            </p>
          </div>
          <div>
            <Link
              href="/cursos"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover transition-colors"
            >
              Ir a Cursos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-1.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al Inicio
        </Link>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Trayectoria
          </h1>
        </div>
        <p className="text-sm text-[#475569]">
          Buscá un alumno por apellido, nombre o DNI para ver qué adeuda, qué
          desaprobó y qué aprobó.
        </p>
      </div>

      {/* Buscador y filtros */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <label htmlFor="buscador-alumno-trayectoria" className="sr-only">
            Buscar alumno
          </label>
          <input
            id="buscador-alumno-trayectoria"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Escribí apellido, nombre o DNI del alumno..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-brand-bg/40 pl-10 pr-10 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {(ciclos.length > 1 || instituciones.length > 1) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {ciclos.length > 1 && (
              <select
                aria-label="Filtrar por ciclo lectivo"
                value={filtroCiclo}
                onChange={(e) => setFiltroCiclo(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] tabular-nums focus:border-brand-primary focus:outline-none"
              >
                <option value="">Todos los ciclos</option>
                {ciclos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            )}
            {instituciones.length > 1 && (
              <select
                aria-label="Filtrar por colegio"
                value={filtroInstitucion}
                onChange={(e) => setFiltroInstitucion(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] focus:border-brand-primary focus:outline-none"
              >
                <option value="">Todos los colegios</option>
                {instituciones.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      {/* Lista de resultados */}
      <section aria-label="Resultados de alumnos" className="space-y-2.5">
        <p className="text-xs font-medium text-[#475569] px-1 tabular-nums">
          {resultados.length}{" "}
          {resultados.length === 1 ? "alumno encontrado" : "alumnos encontrados"}
        </p>

        {resultados.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-sm text-[#475569]">
            No se encontraron alumnos que coincidan con tu búsqueda.
          </div>
        ) : (
          <div
            data-testid="resultados-buscador-trayectoria"
            className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]"
          >
            {resultados.map((al) => (
              <Link
                key={`${al.cursoId}:${al.alumnoId}`}
                href={`/cursos/${al.cursoId}/alumnos/${al.alumnoId}/trayectoria?origen=buscador`}
                data-testid={`resultado-trayectoria-${al.alumnoId}`}
                className="group flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#0F172A] group-hover:text-brand-primary transition-colors">
                      {al.apellido}, {al.nombre}
                    </span>
                    {al.documento && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-[#475569] tabular-nums">
                        DNI {al.documento}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#475569] tabular-nums truncate">
                    {al.cursoEtiqueta} · Ciclo {al.cicloAnio} ·{" "}
                    {al.institucionNombre}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-brand-primary shrink-0 transition-colors" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
