"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Bell, Check, Save } from "lucide-react";
import { actualizarPreferenciasNotificacionesAction } from "@/app/actions";
import type { PreferenciasNotificaciones } from "@/lib/domain/notificaciones-inicio";

export function ConfiguracionNotificacionesClient({
  inicial,
}: {
  inicial: PreferenciasNotificaciones;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [ausenciasActiva, setAusenciasActiva] = useState(
    inicial.alertaAusenciasActiva
  );
  const [ausenciasMinimo, setAusenciasMinimo] = useState(
    String(inicial.alertaAusenciasMinimo)
  );
  const [calificacionesActiva, setCalificacionesActiva] = useState(
    inicial.alertaCalificacionesActiva
  );
  const [calificacionesMinimo, setCalificacionesMinimo] = useState(
    String(inicial.alertaCalificacionesMinimo)
  );

  const [error, setError] = useState<string | null>(null);
  const [guardadoOk, setGuardadoOk] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setGuardadoOk(false);

    const minAus = Number(ausenciasMinimo);
    const minCal = Number(calificacionesMinimo);

    startTransition(async () => {
      const res = await actualizarPreferenciasNotificacionesAction({
        alertaAusenciasActiva: ausenciasActiva,
        alertaAusenciasMinimo: minAus,
        alertaCalificacionesActiva: calificacionesActiva,
        alertaCalificacionesMinimo: minCal,
      });

      if (!res.ok) {
        setError(res.error ?? "No se pudieron guardar las preferencias.");
        return;
      }

      setGuardadoOk(true);
      router.refresh();
    });
  };

  return (
    <section
      id="notificaciones"
      aria-labelledby="heading-config-notificaciones"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-2xs space-y-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary shrink-0">
          <Bell className="h-5 w-5" />
        </div>
        <div className="space-y-0.5">
          <h2
            id="heading-config-notificaciones"
            className="text-base font-semibold text-[#0F172A]"
          >
            Notificaciones del Inicio
          </h2>
          <p className="text-sm text-[#475569]">
            Elegí qué avisos querés ver en la pantalla de Inicio y a partir de qué
            cantidad.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-brand-alert/30 bg-brand-alert-soft px-4 py-2.5 text-sm text-brand-alert-text"
        >
          {error}
        </div>
      )}

      {guardadoOk && (
        <div
          role="status"
          className="inline-flex items-center gap-2 rounded-xl border border-brand-support/40 bg-brand-support-soft px-4 py-2 text-sm font-medium text-brand-support-text"
        >
          <Check className="h-4 w-4 shrink-0" />
          Preferencias guardadas correctamente.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Regla 1: Ausencias seguidas */}
        <div className="rounded-xl border border-[#E2E8F0] bg-brand-bg/50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="chk-alerta-ausencias"
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <input
                id="chk-alerta-ausencias"
                type="checkbox"
                checked={ausenciasActiva}
                onChange={(e) => {
                  setAusenciasActiva(e.target.checked);
                  setGuardadoOk(false);
                }}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-brand-primary"
              />
              <span className="text-sm font-semibold text-[#0F172A]">
                Avisar cuando un alumno acumula ausentes seguidos
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3 pl-0 sm:pl-6">
            <label
              htmlFor="input-min-ausencias"
              className="text-sm text-[#475569]"
            >
              Mínimo de ausentes seguidos para avisar:
            </label>
            <input
              id="input-min-ausencias"
              type="number"
              min={1}
              max={30}
              required
              disabled={!ausenciasActiva}
              value={ausenciasMinimo}
              onChange={(e) => {
                setAusenciasMinimo(e.target.value);
                setGuardadoOk(false);
              }}
              className="w-24 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm font-semibold text-[#0F172A] tabular-nums disabled:opacity-50 focus:border-brand-primary focus:outline-none"
            />
          </div>
          <p className="text-xs text-[#475569] pl-0 sm:pl-6">
            Cuenta solo ausencias injustificadas en las últimas clases efectivas
            hasta hoy (por ejemplo, <strong>4</strong> equivale a más de 3
            ausentes seguidos).
          </p>
        </div>

        {/* Regla 2: Calificaciones pendientes */}
        <div className="rounded-xl border border-[#E2E8F0] bg-brand-bg/50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="chk-alerta-calificaciones"
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <input
                id="chk-alerta-calificaciones"
                type="checkbox"
                checked={calificacionesActiva}
                onChange={(e) => {
                  setCalificacionesActiva(e.target.checked);
                  setGuardadoOk(false);
                }}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-brand-primary"
              />
              <span className="text-sm font-semibold text-[#0F172A]">
                Avisar cuando un alumno tiene calificaciones sin cargar
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3 pl-0 sm:pl-6">
            <label
              htmlFor="input-min-calificaciones"
              className="text-sm text-[#475569]"
            >
              Mínimo de calificaciones sin calificar:
            </label>
            <input
              id="input-min-calificaciones"
              type="number"
              min={1}
              max={30}
              required
              disabled={!calificacionesActiva}
              value={calificacionesMinimo}
              onChange={(e) => {
                setCalificacionesMinimo(e.target.value);
                setGuardadoOk(false);
              }}
              className="w-24 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm font-semibold text-[#0F172A] tabular-nums disabled:opacity-50 focus:border-brand-primary focus:outline-none"
            />
          </div>
          <p className="text-xs text-[#475569] pl-0 sm:pl-6">
            Cuenta únicamente contenidos con fecha menor o igual a hoy que aún no
            tienen nota cargada.
          </p>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-60 transition-colors"
          >
            <Save className="h-4 w-4" />
            {isPending ? "Guardando..." : "Guardar preferencias"}
          </button>
        </div>
      </form>
    </section>
  );
}
