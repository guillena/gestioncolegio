"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Settings,
  TrendingUp,
} from "lucide-react";
import { TooltipIconButton } from "@/components/TooltipIconButton";
import type { NotificacionInicio } from "@/lib/domain/notificaciones-inicio";

const ACCESOS_PRINCIPALES = [
  {
    id: "asistencias",
    href: "/asistencias",
    titulo: "Asistencias",
    descripcion: "Tomar asistencia, registrar faltas o días sin clase.",
    Icon: CalendarCheck2,
  },
  {
    id: "calificaciones",
    href: "/calificaciones",
    titulo: "Calificaciones",
    descripcion: "Cargar contenidos evaluados y notas por cuatrimestre.",
    Icon: ClipboardCheck,
  },
  {
    id: "trayectoria",
    href: "/trayectoria",
    titulo: "Trayectoria",
    descripcion: "Consultar qué adeuda, desaprobó y aprobó cada alumno.",
    Icon: TrendingUp,
  },
  {
    id: "informe-final",
    href: "/informe-final",
    titulo: "Informe Final",
    descripcion: "Ver promedios anuales, intensificación y cierre.",
    Icon: FileText,
  },
] as const;

export function InicioClient({
  nombreUsuario,
  notificaciones,
}: {
  nombreUsuario: string;
  notificaciones: NotificacionInicio[];
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Encabezado simple y cálido con rueda de Configuración a la altura del título */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Hola, {nombreUsuario}
          </h1>
          <p className="text-sm sm:text-base text-[#475569]">
            Elegí una opción para empezar.
          </p>
        </div>
        <TooltipIconButton
          testId="inicio-btn-configuracion"
          label="Configuración"
          href="/configuracion"
          icon={<Settings className="h-5 w-5" />}
          className="h-10 w-10 rounded-xl shrink-0"
        />
      </div>

      {/* 4 Botones / Tarjetas principales grandes */}
      <section
        aria-label="Accesos principales"
        data-testid="accesos-principales-inicio"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {ACCESOS_PRINCIPALES.map(({ id, href, titulo, descripcion, Icon }) => (
          <Link
            key={id}
            href={href}
            data-testid={`inicio-btn-${id}`}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs hover:border-brand-primary hover:shadow-md transition-all"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary shrink-0 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                <Icon className="h-6 w-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="text-lg font-bold text-[#0F172A] group-hover:text-brand-primary transition-colors">
                  {titulo}
                </h2>
                <p className="text-sm text-[#475569] leading-snug">
                  {descripcion}
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-brand-primary shrink-0 transition-colors" />
          </Link>
        ))}
      </section>

      {/* Card de Notificaciones */}
      <section
        aria-labelledby="heading-notificaciones-inicio"
        data-testid="card-notificaciones"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-2xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary shrink-0">
              <Bell className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <h2
                id="heading-notificaciones-inicio"
                className="text-base font-semibold text-[#0F172A]"
              >
                Notificaciones
              </h2>
              {notificaciones.length > 0 && (
                <span
                  data-testid="badge-total-notificaciones"
                  className="rounded-full bg-brand-alert-soft px-2.5 py-0.5 text-xs font-semibold text-brand-alert-text tabular-nums"
                >
                  {notificaciones.length}
                </span>
              )}
            </div>
          </div>

          <Link
            href="/configuracion#notificaciones"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
            Configurar alertas
          </Link>
        </div>

        {notificaciones.length === 0 ? (
          <div
            data-testid="notificaciones-vacias"
            className="flex items-center gap-3 rounded-xl bg-brand-bg/60 px-4 py-3.5 text-sm text-[#475569]"
          >
            <CheckCircle2 className="h-5 w-5 text-brand-support-text shrink-0" />
            <span>
              No hay notificaciones pendientes según tu configuración actual.
            </span>
          </div>
        ) : (
          <ul className="divide-y divide-[#E2E8F0]">
            {notificaciones.map((n) => {
              const esAusencia = n.tipo === "AUSENCIAS_CONSECUTIVAS";
              return (
                <li key={n.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={n.href}
                    data-testid={`notif-item-${n.id}`}
                    className="group flex flex-col gap-2 rounded-xl p-2 -mx-2 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-lg shrink-0 ${
                          esAusencia
                            ? "bg-brand-alert-soft text-brand-alert-text"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        <AlertTriangle className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-[#0F172A] group-hover:text-brand-primary transition-colors">
                          {n.alumnoNombreCompleto}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {n.etiquetaCurso} · {n.institucionNombre}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pl-10 sm:pl-0 shrink-0">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                          esAusencia
                            ? "bg-brand-alert-soft text-brand-alert-text"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {esAusencia
                          ? `${n.cantidad} ausentes seguidos`
                          : `${n.cantidad} calificaciones sin calificar`}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary">
                        {esAusencia ? "Ir a Asistencias" : "Ir a Calificaciones"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
