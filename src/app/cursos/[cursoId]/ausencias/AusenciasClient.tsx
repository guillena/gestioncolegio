"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Plus, UserPlus } from "lucide-react";
import { crearAlumnoAction, guardarAusenciaAction } from "@/app/actions";
import { formatFechaCorta } from "@/lib/domain/ciclo-lectivo";
import type { GrillaAusenciasCurso } from "@/lib/services/attendance-tracking";

type TipoAus = "AUSENTE" | "JUSTIFICADA" | "TARDE" | null;

const NEXT_STATE: Record<string, TipoAus> = {
  PRESENTE: "AUSENTE",
  AUSENTE: "JUSTIFICADA",
  JUSTIFICADA: "TARDE",
  TARDE: null,
};

function badgeConfig(tipo: TipoAus) {
  if (tipo === "AUSENTE") {
    return {
      code: "A",
      title: "Ausente (clic para cambiar a Justificada)",
      cls: "bg-red-100 text-red-800 border-brand-alert/30 hover:bg-red-200/70",
    };
  }
  if (tipo === "JUSTIFICADA") {
    return {
      code: "J",
      title: "Justificada (clic para cambiar a Tarde)",
      cls: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200/70",
    };
  }
  if (tipo === "TARDE") {
    return {
      code: "T",
      title: "Tarde (clic para volver a Presente)",
      cls: "bg-[#FEF3C7] text-[#92400E] border-amber-200 hover:bg-amber-200/70",
    };
  }
  return {
    code: "·",
    title: "Presente (clic para marcar Ausente)",
    cls: "bg-white text-slate-300 border-[#E2E8F0] hover:border-brand-primary hover:text-brand-primary",
  };
}

export function AusenciasClient({
  cursoId,
  grillaC1,
  grillaC2,
}: {
  cursoId: string;
  grillaC1: GrillaAusenciasCurso;
  grillaC2: GrillaAusenciasCurso;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [cuatrimestre, setCuatrimestre] = useState<1 | 2>(1);
  const [showAddAlumno, setShowAddAlumno] = useState(false);
  const [apellido, setApellido] = useState("");
  const [nombre, setNombre] = useState("");
  const [documento, setDocumento] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [localOverrides, setLocalOverrides] = useState<Record<string, TipoAus>>({});

  const grilla = cuatrimestre === 1 ? grillaC1 : grillaC2;

  const getCellState = (
    alumnoId: string,
    fecha: string,
    serverVal?: "AUSENTE" | "JUSTIFICADA" | "TARDE"
  ): TipoAus => {
    const key = `${alumnoId}:${fecha}`;
    if (key in localOverrides) return localOverrides[key];
    return serverVal ?? null;
  };

  const handleCycleCell = (
    alumnoId: string,
    fecha: string,
    current: TipoAus
  ) => {
    const next = NEXT_STATE[current ?? "PRESENTE"];
    const key = `${alumnoId}:${fecha}`;
    setLocalOverrides((prev) => ({ ...prev, [key]: next }));
    startTransition(async () => {
      const res = await guardarAusenciaAction({
        alumnoId,
        cursoId,
        fecha,
        tipo: next,
      });
      if (!res.ok) {
        setError(res.error ?? "No se pudo guardar la ausencia.");
      }
      router.refresh();
    });
  };

  const handleCrearAlumno = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await crearAlumnoAction({ cursoId, apellido, nombre, documento });
      if (!res.ok) {
        setError(res.error ?? "No se pudo agregar el alumno.");
        return;
      }
      setApellido("");
      setNombre("");
      setDocumento("");
      setShowAddAlumno(false);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCuatrimestre(1)}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              cuatrimestre === 1
                ? "bg-brand-primary text-white"
                : "bg-brand-bg text-[#475569] hover:bg-slate-200/70"
            }`}
          >
            1.º Cuatrimestre ({grillaC1.fechas.length} clases)
          </button>
          <button
            type="button"
            onClick={() => setCuatrimestre(2)}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              cuatrimestre === 2
                ? "bg-brand-primary text-white"
                : "bg-brand-bg text-[#475569] hover:bg-slate-200/70"
            }`}
          >
            2.º Cuatrimestre ({grillaC2.fechas.length} clases)
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAddAlumno((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-primary px-3.5 py-2 text-sm font-medium text-brand-primary hover:bg-brand-primary-soft"
        >
          <UserPlus className="h-4 w-4" />
          Agregar alumno
        </button>
      </div>

      {/* Leyenda rápida */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569] px-1">
        <span>1 clic por celda cicla:</span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#E2E8F0] bg-white text-slate-400">
            ·
          </span>{" "}
          Presente
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-brand-alert/30 bg-red-100 font-semibold text-red-800">
            A
          </span>{" "}
          Ausente
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-blue-200 bg-blue-100 font-semibold text-blue-800">
            J
          </span>{" "}
          Justificada
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-amber-200 bg-[#FEF3C7] font-semibold text-[#92400E]">
            T
          </span>{" "}
          Tarde
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-4 py-2 text-sm text-[#92400E]"
        >
          {error}
        </div>
      )}

      {/* Alta rápida de alumno */}
      {showAddAlumno && (
        <form
          onSubmit={handleCrearAlumno}
          className="max-w-3xl rounded-xl border border-brand-primary/30 bg-white p-4 space-y-3"
        >
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Alta rápida de alumno (queda disponible también en Calificaciones)
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="al-apellido" className="block text-xs font-medium text-[#0F172A]">
                Apellido *
              </label>
              <input
                id="al-apellido"
                required
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                placeholder="Ej. Gómez"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="al-nombre" className="block text-xs font-medium text-[#0F172A]">
                Nombre *
              </label>
              <input
                id="al-nombre"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Sofía"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="al-dni" className="block text-xs font-medium text-[#0F172A]">
                DNI (opcional)
              </label>
              <input
                id="al-dni"
                value={documento}
                onChange={(e) => setDocumento(e.target.value)}
                placeholder="Ej. 52194420"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 py-1.5 text-xs font-medium text-white hover:bg-brand-primary-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              Guardar alumno
            </button>
            <button
              type="button"
              onClick={() => setShowAddAlumno(false)}
              className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-slate-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {grilla.fechas.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#475569]">
          Este curso no tiene días de cursada configurados para generar fechas en este cuatrimestre.
        </div>
      ) : grilla.alumnos.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#475569]">
          Aún no hay alumnos cargados en este curso. Usá <strong>Agregar alumno</strong> para empezar.
        </div>
      ) : (
        <>
          {/* Grilla Desktop / Tablet */}
          <div className="hidden md:block rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-brand-bg text-xs text-[#475569]">
                    <th className="sticky left-0 z-10 bg-brand-bg px-4 py-3 font-semibold text-[#0F172A] min-w-[190px] border-r border-[#E2E8F0]">
                      Alumno
                    </th>
                    {grilla.fechas.map((f) => (
                      <th
                        key={f}
                        className="px-2 py-2.5 text-center font-medium tabular-nums min-w-[54px] border-r border-[#E2E8F0]"
                        title={f}
                      >
                        {formatFechaCorta(f)}
                      </th>
                    ))}
                    <th className="bg-brand-bg px-3 py-2.5 text-center font-semibold text-[#0F172A] min-w-[110px]">
                      Totales A/J/T
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {grilla.alumnos.map((al) => {
                    let countA = 0;
                    let countJ = 0;
                    let countT = 0;
                    for (const f of grilla.fechas) {
                      const st = getCellState(al.alumnoId, f, al.porFecha[f]);
                      if (st === "AUSENTE") countA++;
                      else if (st === "JUSTIFICADA") countJ++;
                      else if (st === "TARDE") countT++;
                    }

                    return (
                      <tr key={al.alumnoId} className="hover:bg-slate-50/70">
                        <td className="sticky left-0 z-10 bg-white px-4 py-2.5 font-medium text-[#0F172A] border-r border-[#E2E8F0]">
                          {al.apellido}, {al.nombre}
                        </td>
                        {grilla.fechas.map((f) => {
                          const st = getCellState(al.alumnoId, f, al.porFecha[f]);
                          const cfg = badgeConfig(st);
                          return (
                            <td
                              key={f}
                              className="px-1.5 py-1.5 text-center border-r border-[#E2E8F0]"
                            >
                              <button
                                type="button"
                                onClick={() => handleCycleCell(al.alumnoId, f, st)}
                                title={cfg.title}
                                aria-label={`Asistencia ${al.apellido} ${al.nombre} ${f}`}
                                data-testid={`aus-${al.alumnoId}-${f}`}
                                className={`h-8 w-8 rounded-md border text-xs font-semibold transition-colors ${cfg.cls}`}
                              >
                                {cfg.code}
                              </button>
                            </td>
                          );
                        })}
                        <td className="bg-brand-bg px-3 py-2 text-center text-xs font-medium tabular-nums">
                          <span className="text-brand-alert-text">{countA}A</span> ·{" "}
                          <span className="text-blue-700">{countJ}J</span> ·{" "}
                          <span className="text-[#92400E]">{countT}T</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Vista Mobile (< 768px) */}
          <div className="space-y-3 md:hidden">
            {grilla.alumnos.map((al) => (
              <div
                key={al.alumnoId}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[#0F172A]">
                    {al.apellido}, {al.nombre}
                  </h3>
                  <span className="text-xs text-[#475569] tabular-nums">
                    {al.totales.ausentes}A · {al.totales.justificadas}J ·{" "}
                    {al.totales.tardes}T
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {grilla.fechas.map((f) => {
                    const st = getCellState(al.alumnoId, f, al.porFecha[f]);
                    const cfg = badgeConfig(st);
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => handleCycleCell(al.alumnoId, f, st)}
                        aria-label={`Asistencia mobile ${al.apellido} ${al.nombre} ${f}`}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium tabular-nums ${cfg.cls}`}
                      >
                        <span>{formatFechaCorta(f)}</span>
                        <span className="font-bold">{cfg.code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
