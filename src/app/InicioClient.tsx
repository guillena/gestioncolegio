"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarCheck2,
  ClipboardCheck,
  Clock,
  FileText,
  GraduationCap,
  NotebookPen,
  Users,
} from "lucide-react";
import { nombreDiaSemana } from "@/lib/domain/ciclo-lectivo";

export interface HorarioInicio {
  id: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
}

export interface CursoInicio {
  id: string;
  anioEscolar: string;
  division: string;
  materia: string;
  institucion: { id: string; nombre: string };
  cicloLectivo: { id: string; anio: number };
  horarios: HorarioInicio[];
}

export interface OptionInicio {
  id: string;
  label: string;
}

const QUICK_LINK_CLASS =
  "inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:border-brand-primary hover:bg-brand-primary-soft/50 hover:text-brand-primary transition-colors";

const QUICK_PRIMARY_LINK_CLASS =
  "inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-lg bg-brand-primary px-3 py-2 text-xs font-medium text-white hover:bg-brand-primary-hover transition-colors";

function CursoQuickActions({
  cursoId,
  highlightAusencias = false,
}: {
  cursoId: string;
  highlightAusencias?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 shrink-0">
      <Link
        href={`/cursos/${cursoId}/asistencias`}
        className={highlightAusencias ? QUICK_PRIMARY_LINK_CLASS : QUICK_LINK_CLASS}
      >
        <CalendarCheck2 className="h-3.5 w-3.5 shrink-0" />
        <span>Asistencias</span>
      </Link>
      <Link href={`/cursos/${cursoId}/calificaciones`} className={QUICK_LINK_CLASS}>
        <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
        <span>Calificaciones</span>
      </Link>
      <Link href={`/cursos/${cursoId}/informe-final`} className={QUICK_LINK_CLASS}>
        <FileText className="h-3.5 w-3.5 shrink-0" />
        <span>Informe</span>
      </Link>
      <Link href={`/cursos/${cursoId}/notas`} className={QUICK_LINK_CLASS}>
        <NotebookPen className="h-3.5 w-3.5 shrink-0" />
        <span>Notas</span>
      </Link>
      <Link href={`/cursos/${cursoId}/alumnos`} className={QUICK_LINK_CLASS}>
        <Users className="h-3.5 w-3.5 shrink-0" />
        <span>Alumnos</span>
      </Link>
    </div>
  );
}

export function InicioClient({
  cursos,
  instituciones,
  ciclos,
}: {
  cursos: CursoInicio[];
  instituciones: OptionInicio[];
  ciclos: OptionInicio[];
}) {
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
    return cursosFiltrados
      .map((curso) => {
        const horariosHoy = curso.horarios
          .filter((h) => h.diaSemana === hoyInfo.diaSemana)
          .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
        if (horariosHoy.length === 0) return null;
        return {
          curso,
          horariosHoy,
          primeraHora: horariosHoy[0].horaInicio,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.primeraHora.localeCompare(b.primeraHora));
  }, [cursosFiltrados, hoyInfo]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Cabecera operativa + filtros */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
              Inicio
            </h1>
            {hoyInfo && (
              <span className="rounded-md bg-brand-primary-soft px-2.5 py-0.5 text-xs font-medium text-brand-primary tabular-nums">
                {hoyInfo.etiqueta}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#475569]">
            Acceso directo a asistencias, calificaciones e informes de tus cursos.
          </p>
        </div>

        {cursos.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filtrar inicio por ciclo lectivo"
              value={filtroCiclo}
              onChange={(e) => setFiltroCiclo(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
            >
              {ciclos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
              <option value="">Todos los ciclos</option>
            </select>

            <select
              aria-label="Filtrar inicio por colegio"
              value={filtroInstitucion}
              onChange={(e) => setFiltroInstitucion(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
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

      {/* Estado vacío (cuenta sin cursos) */}
      {cursos.length === 0 ? (
        <section
          data-testid="inicio-empty"
          className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center space-y-4"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Todavía no tenés cursos configurados
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#475569]">
              Creá tu primer curso con sus horarios de cursada para acceder en un clic a
              asistencias, calificaciones e informe final desde acá.
            </p>
          </div>
          <div>
            <Link
              href="/cursos"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors"
            >
              <span>Crear primer curso</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* Sección: Clases de hoy */}
          {clasesDeHoy.length > 0 && (
            <section
              aria-labelledby="heading-clases-hoy"
              data-testid="clases-de-hoy"
              className="space-y-3"
            >
              <div className="flex items-center gap-2">
                <h2
                  id="heading-clases-hoy"
                  className="text-sm font-semibold uppercase tracking-wide text-brand-primary"
                >
                  Clases de hoy
                </h2>
                <span className="rounded-full bg-brand-primary-soft px-2 py-0.5 text-xs font-semibold text-brand-primary tabular-nums">
                  {clasesDeHoy.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {clasesDeHoy.map(({ curso, horariosHoy }) => (
                  <article
                    key={curso.id}
                    data-testid={`hoy-curso-${curso.id}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-brand-primary/30 bg-white p-4 shadow-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-brand-primary-soft px-2 py-0.5 text-xs font-semibold text-brand-primary tabular-nums">
                          <Clock className="h-3 w-3" />
                          {horariosHoy
                            .map((h) => `${h.horaInicio}–${h.horaFin}`)
                            .join(" · ")}
                        </span>
                        <span className="text-xs text-[#475569] truncate">
                          {curso.institucion.nombre}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#0F172A]">
                        {curso.anioEscolar} {curso.division} — {curso.materia}
                      </h3>
                    </div>

                    <CursoQuickActions cursoId={curso.id} highlightAusencias />
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Sección: Tus cursos */}
          <section
            aria-labelledby="heading-tus-cursos"
            data-testid="tus-cursos"
            className="space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2
                  id="heading-tus-cursos"
                  className="text-sm font-semibold uppercase tracking-wide text-[#475569]"
                >
                  Tus cursos
                </h2>
                <span className="rounded-full bg-white border border-[#E2E8F0] px-2 py-0.5 text-xs font-semibold text-[#475569] tabular-nums">
                  {cursosFiltrados.length}
                </span>
              </div>
              <Link
                href="/cursos"
                className="text-xs font-medium text-brand-primary hover:underline"
              >
                Administrar cursos
              </Link>
            </div>

            {cursosFiltrados.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-sm text-[#475569]">
                No hay cursos para el ciclo lectivo y colegio seleccionados.
              </div>
            ) : (
              <div className="space-y-2.5">
                {cursosFiltrados.map((curso) => (
                  <article
                    key={curso.id}
                    data-testid={`inicio-curso-${curso.id}`}
                    className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-[#0F172A]">
                        {curso.anioEscolar} {curso.division} — {curso.materia}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[#475569] tabular-nums">
                        {curso.institucion.nombre}
                        {!filtroCiclo ? ` · Ciclo ${curso.cicloLectivo.anio}` : ""}
                      </p>
                    </div>

                    <CursoQuickActions cursoId={curso.id} />
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
