"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  ClipboardCheck,
  Clock,
  FileText,
  GraduationCap,
} from "lucide-react";
import { nombreDiaSemana } from "@/lib/domain/ciclo-lectivo";

export type SeccionCursoDestino =
  | "asistencias"
  | "calificaciones"
  | "informe-final";

export interface HorarioSelector {
  id: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
}

export interface CursoSelector {
  id: string;
  anioEscolar: string;
  division: string;
  materia: string;
  institucion: { id: string; nombre: string };
  cicloLectivo: { id: string; anio: number };
  horarios: HorarioSelector[];
}

export interface OptionSelector {
  id: string;
  label: string;
}

const SECCION_META: Record<
  SeccionCursoDestino,
  {
    titulo: string;
    descripcion: string;
    accionCorta: string;
    Icon: typeof CalendarCheck2;
  }
> = {
  asistencias: {
    titulo: "Asistencias",
    descripcion: "Elegí el curso en el que querés tomar asistencia o ver faltas.",
    accionCorta: "Abrir Asistencias",
    Icon: CalendarCheck2,
  },
  calificaciones: {
    titulo: "Calificaciones",
    descripcion: "Elegí el curso en el que querés cargar contenidos o notas.",
    accionCorta: "Abrir Calificaciones",
    Icon: ClipboardCheck,
  },
  "informe-final": {
    titulo: "Informe Final",
    descripcion: "Elegí el curso cuyo informe final querés consultar o completar.",
    accionCorta: "Abrir Informe Final",
    Icon: FileText,
  },
};

export function SelectorCursoSeccion({
  seccion,
  cursos,
  instituciones,
  ciclos,
}: {
  seccion: SeccionCursoDestino;
  cursos: CursoSelector[];
  instituciones: OptionSelector[];
  ciclos: OptionSelector[];
}) {
  const meta = SECCION_META[seccion];
  const Icon = meta.Icon;

  const initialCicloId =
    ciclos.find((c) => cursos.some((cu) => cu.cicloLectivo.id === c.id))?.id ??
    ciclos[0]?.id ??
    "";
  const [filtroCiclo, setFiltroCiclo] = useState<string>(initialCicloId);
  const [filtroInstitucion, setFiltroInstitucion] = useState<string>("");
  const [hoyInfo, setHoyInfo] = useState<{
    diaSemana: number;
    etiqueta: string;
  } | null>(null);

  useEffect(() => {
    const now = new Date();
    const jsDay = now.getDay();
    const diaSemana = jsDay === 0 ? 7 : jsDay;
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    setHoyInfo({
      diaSemana,
      etiqueta: `${nombreDiaSemana(diaSemana)} ${dd}/${mm}`,
    });
  }, []);

  const cursosFiltrados = useMemo(
    () =>
      cursos.filter(
        (c) =>
          (!filtroCiclo || c.cicloLectivo.id === filtroCiclo) &&
          (!filtroInstitucion || c.institucion.id === filtroInstitucion)
      ),
    [cursos, filtroCiclo, filtroInstitucion]
  );

  const clasesDeHoy = useMemo(() => {
    if (!hoyInfo) return [];
    const items: {
      curso: CursoSelector;
      horariosHoy: HorarioSelector[];
      primeraHora: string;
    }[] = [];

    for (const curso of cursosFiltrados) {
      const horariosHoy = curso.horarios
        .filter((h) => h.diaSemana === hoyInfo.diaSemana)
        .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
      if (horariosHoy.length > 0) {
        items.push({
          curso,
          horariosHoy,
          primeraHora: horariosHoy[0].horaInicio,
        });
      }
    }

    return items.sort((a, b) => a.primeraHora.localeCompare(b.primeraHora));
  }, [cursosFiltrados, hoyInfo]);

  if (cursos.length === 0) {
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
          data-testid="empty-cursos-selector"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center space-y-4 shadow-xs"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-[#0F172A]">
              Todavía no tenés cursos creados
            </h1>
            <p className="text-sm text-[#475569] max-w-md mx-auto">
              Para usar <strong>{meta.titulo}</strong>, primero creá tu primer
              curso indicando año, división, materia y días de clase.
            </p>
          </div>
          <div>
            <Link
              href="/cursos"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover transition-colors"
            >
              Crear mi primer curso
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const mostrarFiltros = ciclos.length > 1 || instituciones.length > 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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
              <Icon className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              {meta.titulo}
            </h1>
          </div>
          <p className="text-sm text-[#475569]">{meta.descripcion}</p>
        </div>

        {mostrarFiltros && (
          <div className="flex flex-wrap items-center gap-2">
            {ciclos.length > 1 && (
              <div>
                <label htmlFor="selector-filtro-ciclo" className="sr-only">
                  Filtrar por ciclo lectivo
                </label>
                <select
                  id="selector-filtro-ciclo"
                  aria-label="Filtrar por ciclo lectivo"
                  value={filtroCiclo}
                  onChange={(e) => setFiltroCiclo(e.target.value)}
                  className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-brand-primary focus:outline-none"
                >
                  {ciclos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {instituciones.length > 1 && (
              <div>
                <label htmlFor="selector-filtro-colegio" className="sr-only">
                  Filtrar por colegio
                </label>
                <select
                  id="selector-filtro-colegio"
                  aria-label="Filtrar por colegio"
                  value={filtroInstitucion}
                  onChange={(e) => setFiltroInstitucion(e.target.value)}
                  className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-brand-primary focus:outline-none"
                >
                  <option value="">Todos los colegios</option>
                  {instituciones.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Clases de hoy */}
      {hoyInfo && clasesDeHoy.length > 0 && (
        <section
          aria-labelledby="heading-clases-hoy"
          data-testid="seccion-clases-hoy"
          className="rounded-2xl border border-brand-primary/25 bg-brand-primary-soft/60 p-4 sm:p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-primary shrink-0" />
              <h2
                id="heading-clases-hoy"
                className="text-sm font-semibold text-[#0F172A]"
              >
                Clases de hoy
              </h2>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-brand-primary border border-brand-primary/20">
              {hoyInfo.etiqueta}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {clasesDeHoy.map(({ curso, horariosHoy }) => (
              <Link
                key={curso.id}
                href={`/cursos/${curso.id}/${seccion}`}
                data-testid={`hoy-curso-${curso.id}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 hover:border-brand-primary/60 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-[#0F172A] group-hover:text-brand-primary transition-colors">
                    {curso.anioEscolar} {curso.division} — {curso.materia}
                  </h3>
                  <p className="mt-1 truncate text-xs text-[#475569] tabular-nums">
                    Ciclo {curso.cicloLectivo.anio} · {curso.institucion.nombre}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-brand-primary-soft px-2 py-0.5 text-xs font-semibold text-brand-primary tabular-nums">
                    {horariosHoy
                      .map((h) => `${h.horaInicio}–${h.horaFin}`)
                      .join(" · ")}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-brand-primary shrink-0 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Todos los cursos */}
      <section aria-labelledby="heading-tus-cursos" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="heading-tus-cursos"
            className="text-sm font-semibold text-[#0F172A]"
          >
            Tus cursos ({cursosFiltrados.length})
          </h2>
        </div>

        {cursosFiltrados.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#475569]">
            No hay cursos para el filtro seleccionado.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cursosFiltrados.map((curso) => (
              <Link
                key={curso.id}
                href={`/cursos/${curso.id}/${seccion}`}
                data-testid={`selector-curso-${curso.id}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 hover:border-brand-primary/60 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-[#0F172A] group-hover:text-brand-primary transition-colors">
                    {curso.anioEscolar} {curso.division} — {curso.materia}
                  </h3>
                  <p className="mt-1 truncate text-xs text-[#475569] tabular-nums">
                    Ciclo {curso.cicloLectivo.anio} · {curso.institucion.nombre}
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
