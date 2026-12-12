"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  XCircle,
} from "lucide-react";
import {
  obtenerRangoColorCalificacion,
  obtenerRangoColorIntermedio,
  type RangoColorCalificacion,
} from "@/lib/domain/calificaciones";
import { formatFechaCorta } from "@/lib/domain/ciclo-lectivo";
import type {
  ItemTrayectoriaContenido,
  TrayectoriaCuatrimestre,
} from "@/lib/domain/trayectoria";
import type { TrayectoriaAlumnoDetalle } from "@/lib/services/trayectoria";

function badgeColorClass(rango: RangoColorCalificacion): string {
  if (rango === "ROJO") {
    return "border-brand-alert/30 bg-brand-alert-soft text-brand-alert-text";
  }
  if (rango === "VERDE") {
    return "border-brand-support/40 bg-brand-support-soft text-brand-support-text";
  }
  if (rango === "AZUL") {
    return "border-brand-primary/30 bg-brand-primary-soft text-brand-primary";
  }
  return "border-[#E2E8F0] bg-slate-100 text-[#475569]";
}

function ItemContenidoRow({ item }: { item: ItemTrayectoriaContenido }) {
  return (
    <li className="flex flex-col gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-medium text-[#0F172A] break-words">
          {item.nombre}
        </p>
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#475569]">
          <span className="rounded bg-brand-primary-soft/70 px-1.5 py-0.5 font-semibold text-brand-primary">
            U.{item.unidadRomano}
          </span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5">
            {item.tipoActividadNombre}
          </span>
          <span className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 tabular-nums">
            {formatFechaCorta(item.fechaIso)}
          </span>
        </div>
      </div>

      <div className="shrink-0">
        {item.nota === null ? (
          <span className="inline-flex items-center rounded-lg border border-amber-200 bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#92400E]">
            Sin calificar
          </span>
        ) : (
          <span
            className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-sm font-bold tabular-nums ${badgeColorClass(
              item.rangoColor
            )}`}
          >
            {item.nota.toFixed(2)}
          </span>
        )}
      </div>
    </li>
  );
}

function SeccionCuatrimestreCard({
  numero,
  data,
}: {
  numero: 1 | 2;
  data: TrayectoriaCuatrimestre;
}) {
  const rangoCalif = obtenerRangoColorCalificacion(data.resumen.calificacion);
  const rangoIntermedio = obtenerRangoColorIntermedio(data.resumen.intermedio);

  return (
    <section
      data-testid={`trayectoria-c${numero}`}
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-2xs space-y-5"
    >
      {/* Cabecera del cuatrimestre */}
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#0F172A]">
            {numero}.º Cuatrimestre
          </h2>
          <p className="text-xs text-[#475569] tabular-nums">
            <strong className="text-[#92400E]">{data.adeuda.length}</strong>{" "}
            adeuda ·{" "}
            <strong className="text-brand-alert-text">
              {data.desaprobo.length}
            </strong>{" "}
            desaprobó ·{" "}
            <strong className="text-brand-primary">
              {data.aprobado.length}
            </strong>{" "}
            {data.aprobado.length === 1 ? "aprobado" : "aprobados"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold tabular-nums ${badgeColorClass(
              rangoCalif
            )}`}
          >
            <span>Calificación:</span>
            <span>
              {data.resumen.calificacion !== null
                ? data.resumen.calificacion.toFixed(2)
                : "—"}
            </span>
          </span>
          {data.resumen.intermedio && (
            <span
              className={`inline-flex items-center rounded-xl border px-2.5 py-1.5 text-xs font-bold ${badgeColorClass(
                rangoIntermedio
              )}`}
            >
              {data.resumen.intermedio}
            </span>
          )}
        </div>
      </div>

      {data.totalContenidos === 0 ? (
        <div className="rounded-xl bg-brand-bg/50 p-4 text-sm text-[#475569]">
          Todavía no hay contenidos cargados en este cuatrimestre.
        </div>
      ) : (
        <div className="space-y-4">
          {/* 1. Adeuda */}
          <div
            data-testid={`c${numero}-adeuda`}
            className="rounded-xl border border-amber-200/80 bg-[#FEF3C7]/35 p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#92400E] shrink-0" />
                <h3 className="text-sm font-semibold text-[#92400E]">
                  Adeuda (sin calificar)
                </h3>
              </div>
              <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E] tabular-nums">
                {data.adeuda.length}
              </span>
            </div>
            {data.adeuda.length === 0 ? (
              <p className="text-xs text-[#475569] pl-6">
                No adeuda contenidos sin calificar en este cuatrimestre.
              </p>
            ) : (
              <ul className="space-y-2">
                {data.adeuda.map((item) => (
                  <ItemContenidoRow key={item.id} item={item} />
                ))}
              </ul>
            )}
          </div>

          {/* 2. Desaprobó */}
          <div
            data-testid={`c${numero}-desaprobo`}
            className="rounded-xl border border-brand-alert/25 bg-brand-alert-soft/45 p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-brand-alert-text shrink-0" />
                <h3 className="text-sm font-semibold text-brand-alert-text">
                  Desaprobó (nota &lt; 7)
                </h3>
              </div>
              <span className="rounded-full bg-brand-alert-soft px-2.5 py-0.5 text-xs font-bold text-brand-alert-text tabular-nums">
                {data.desaprobo.length}
              </span>
            </div>
            {data.desaprobo.length === 0 ? (
              <p className="text-xs text-[#475569] pl-6">
                No tiene contenidos desaprobados en este cuatrimestre.
              </p>
            ) : (
              <ul className="space-y-2">
                {data.desaprobo.map((item) => (
                  <ItemContenidoRow key={item.id} item={item} />
                ))}
              </ul>
            )}
          </div>

          {/* 3. Aprobado */}
          <div
            data-testid={`c${numero}-aprobado`}
            className="rounded-xl border border-brand-primary/20 bg-brand-primary-soft/35 p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0" />
                <h3 className="text-sm font-semibold text-brand-primary">
                  Aprobado (nota ≥ 7)
                </h3>
              </div>
              <span className="rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-xs font-bold text-brand-primary tabular-nums">
                {data.aprobado.length}
              </span>
            </div>
            {data.aprobado.length === 0 ? (
              <p className="text-xs text-[#475569] pl-6">
                Aún no tiene contenidos aprobados en este cuatrimestre.
              </p>
            ) : (
              <ul className="space-y-2">
                {data.aprobado.map((item) => (
                  <ItemContenidoRow key={item.id} item={item} />
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export function TrayectoriaAlumnoClient({
  detalle,
  volverHref,
  volverLabel,
}: {
  detalle: TrayectoriaAlumnoDetalle;
  volverHref: string;
  volverLabel: string;
}) {
  const { alumno, curso, cuatrimestre1, cuatrimestre2 } = detalle;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={volverHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {volverLabel}
        </Link>

        <Link
          href={`/cursos/${curso.id}/calificaciones`}
          className="text-xs font-semibold text-brand-primary hover:text-brand-primary-hover"
        >
          Ir a Calificaciones del curso →
        </Link>
      </div>

      {/* Encabezado requerido: Apellido y Nombre, Curso, Año lectivo y Colegio + Descargar PDF */}
      <header
        data-testid="trayectoria-header"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-2xs flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              {alumno.apellido}, {alumno.nombre}
            </h1>
            {alumno.documento && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#475569] tabular-nums">
                DNI {alumno.documento}
              </span>
            )}
            {alumno.archivado && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                <AlertCircle className="h-3.5 w-3.5" />
                Archivado
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm text-[#475569]">
            <span className="font-semibold text-[#0F172A]">
              {curso.etiqueta}
            </span>
            <span>·</span>
            <span className="rounded-md bg-brand-primary-soft px-2 py-0.5 text-xs font-semibold text-brand-primary tabular-nums">
              Ciclo {curso.cicloAnio}
            </span>
            <span>·</span>
            <span className="text-sm font-medium text-[#475569]">
              {curso.institucionNombre}
            </span>
          </div>
        </div>

        <a
          href={`/api/cursos/${curso.id}/alumnos/${alumno.id}/trayectoria/pdf`}
          download
          data-testid="btn-descargar-trayectoria-pdf"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover shrink-0 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Descargar PDF</span>
        </a>
      </header>

      <SeccionCuatrimestreCard numero={1} data={cuatrimestre1} />
      <SeccionCuatrimestreCard numero={2} data={cuatrimestre2} />
    </div>
  );
}
