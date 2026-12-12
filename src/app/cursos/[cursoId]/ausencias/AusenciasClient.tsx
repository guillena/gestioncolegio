"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  UserPlus,
} from "lucide-react";
import {
  crearAlumnoAction,
  eliminarDiaSinClaseAction,
  guardarAusenciaAction,
  guardarDiaSinClaseAction,
} from "@/app/actions";
import { CrudModal } from "@/components/CrudModal";
import { ImportarAlumnosModal } from "@/components/ImportarAlumnosModal";
import { StickyScrollTable } from "@/components/StickyScrollTable";
import { TooltipIconButton } from "@/components/TooltipIconButton";
import {
  LIMITE_FECHAS_RESUMIDAS_ASISTENCIA,
  calcularVentanaFechasAsistencia,
  desplazarIndiceVentanaAsistencia,
  formatFechaArgentina,
  formatFechaCorta,
  obtenerHoyArgentinaIso,
} from "@/lib/domain/ciclo-lectivo";
import {
  MOTIVOS_SIN_CLASE,
  MOTIVO_SIN_CLASE_META,
  type MotivoSinClaseValue,
} from "@/lib/domain/dias-sin-clase";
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
  hoyIso = obtenerHoyArgentinaIso(),
}: {
  cursoId: string;
  grillaC1: GrillaAusenciasCurso;
  grillaC2: GrillaAusenciasCurso;
  hoyIso?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [cuatrimestre, setCuatrimestre] = useState<1 | 2>(1);
  const [verTodasFechas, setVerTodasFechas] = useState(false);
  const [inicioVentana, setInicioVentana] = useState<number | null>(null);
  const [showAddAlumno, setShowAddAlumno] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [apellido, setApellido] = useState("");
  const [nombre, setNombre] = useState("");
  const [documento, setDocumento] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [localOverrides, setLocalOverrides] = useState<Record<string, TipoAus>>({});

  // Modal de Días sin clase
  const [sinClaseModalOpen, setSinClaseModalOpen] = useState(false);
  const [selectedFecha, setSelectedFecha] = useState("");
  const [selectedMotivo, setSelectedMotivo] =
    useState<MotivoSinClaseValue>("AUSENCIA_DOCENTE");
  const [selectedObs, setSelectedObs] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);

  const grilla = cuatrimestre === 1 ? grillaC1 : grillaC2;
  const ventana = calcularVentanaFechasAsistencia({
    fechas: grilla.fechas,
    hoyIso,
    inicioOverride: inicioVentana,
  });
  const hayMasFechasQueLimite =
    grilla.fechas.length > LIMITE_FECHAS_RESUMIDAS_ASISTENCIA;
  const mostrarFlechasLaterales = !verTodasFechas && ventana.hayMasFechas;
  const fechasVisibles = verTodasFechas ? grilla.fechas : ventana.fechasVisibles;

  const handleCambiarCuatrimestre = (next: 1 | 2) => {
    setCuatrimestre(next);
    setInicioVentana(null);
    setVerTodasFechas(false);
  };

  const handleFechasAnteriores = () => {
    setInicioVentana(
      desplazarIndiceVentanaAsistencia({
        totalFechas: grilla.fechas.length,
        inicioActual: ventana.inicio,
        direccion: "anterior",
      })
    );
  };

  const handleFechasSiguientes = () => {
    setInicioVentana(
      desplazarIndiceVentanaAsistencia({
        totalFechas: grilla.fechas.length,
        inicioActual: ventana.inicio,
        direccion: "siguiente",
      })
    );
  };

  const handleIrAHoy = () => {
    setInicioVentana(null);
  };

  const syncFechaFields = (fechaIso: string) => {
    setSelectedFecha(fechaIso);
    const existente = grilla.diasSinClase[fechaIso];
    if (existente) {
      setSelectedMotivo(existente.motivo);
      setSelectedObs(existente.observacion ?? "");
    } else {
      setSelectedMotivo("AUSENCIA_DOCENTE");
      setSelectedObs("");
    }
    setModalError(null);
  };

  const openSinClaseModal = (fechaIso?: string) => {
    const targetFecha =
      fechaIso ??
      fechasVisibles[fechasVisibles.length - 1] ??
      grilla.fechas[0] ??
      "";
    if (!targetFecha) return;
    syncFechaFields(targetFecha);
    setSinClaseModalOpen(true);
  };

  const closeSinClaseModal = () => {
    setSinClaseModalOpen(false);
    setModalError(null);
  };

  const handleGuardarSinClase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFecha) return;
    setModalError(null);
    startTransition(async () => {
      const res = await guardarDiaSinClaseAction({
        cursoId,
        fecha: selectedFecha,
        motivo: selectedMotivo,
        observacion: selectedObs,
      });
      if (!res.ok) {
        setModalError(res.error ?? "No se pudo guardar el día sin clase.");
        return;
      }
      closeSinClaseModal();
      router.refresh();
    });
  };

  const handleRestaurarClase = () => {
    if (!selectedFecha) return;
    setModalError(null);
    startTransition(async () => {
      const res = await eliminarDiaSinClaseAction(cursoId, selectedFecha);
      if (!res.ok) {
        setModalError(res.error ?? "No se pudo restaurar la clase.");
        return;
      }
      closeSinClaseModal();
      router.refresh();
    });
  };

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
    if (fecha in grilla.diasSinClase) return;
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
        setError(res.error ?? "No se pudo guardar la asistencia.");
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

  const isSelectedSinClase = Boolean(selectedFecha && grilla.diasSinClase[selectedFecha]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCambiarCuatrimestre(1)}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors tabular-nums ${
              cuatrimestre === 1
                ? "bg-brand-primary text-white"
                : "bg-brand-bg text-[#475569] hover:bg-slate-200/70"
            }`}
          >
            1.º Cuatrimestre ({grillaC1.clasesEfectivas} clases)
          </button>
          <button
            type="button"
            onClick={() => handleCambiarCuatrimestre(2)}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors tabular-nums ${
              cuatrimestre === 2
                ? "bg-brand-primary text-white"
                : "bg-brand-bg text-[#475569] hover:bg-slate-200/70"
            }`}
          >
            2.º Cuatrimestre ({grillaC2.clasesEfectivas} clases)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {grilla.fechas.length > 0 && (
            <TooltipIconButton
              testId="btn-dias-sin-clase"
              label="Días sin clase"
              icon={<CalendarOff className="h-4 w-4" />}
              onClick={() => openSinClaseModal()}
            />
          )}
          <TooltipIconButton
            testId="btn-importar-alumnos"
            label="Importar alumnos"
            icon={<FileSpreadsheet className="h-4 w-4" />}
            onClick={() => setImportModalOpen(true)}
          />
          <TooltipIconButton
            testId="btn-agregar-alumno"
            label="Agregar alumno"
            icon={<UserPlus className="h-4 w-4" />}
            pressed={showAddAlumno}
            variant={showAddAlumno ? "active" : "outline-primary"}
            onClick={() => setShowAddAlumno((prev) => !prev)}
          />
          <TooltipIconButton
            testId="btn-descargar-asistencias-pdf"
            label="Descargar PDF"
            icon={<Download className="h-4 w-4" />}
            href={`/api/cursos/${cursoId}/asistencias/pdf`}
            download
            variant="solid-primary"
          />
        </div>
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
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#E2E8F0] bg-slate-100 font-semibold text-slate-400">
            —
          </span>{" "}
          Sin clase
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-4 py-2 text-sm text-brand-alert-text"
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
          {/* Barra contextual de navegación de fechas encima de la grilla */}
          {hayMasFechasQueLimite && fechasVisibles.length > 0 && (
            <div
              data-testid="barra-navegacion-fechas"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs"
            >
              <span
                data-testid="rango-fechas-asistencia"
                className="text-[#475569] tabular-nums"
              >
                {verTodasFechas ? (
                  <>
                    Mostrando{" "}
                    <strong className="font-semibold text-[#0F172A]">
                      todas las fechas ({grilla.fechas.length})
                    </strong>
                  </>
                ) : (
                  <>
                    Mostrando{" "}
                    <strong className="font-semibold text-[#0F172A]">
                      {formatFechaCorta(fechasVisibles[0])} al{" "}
                      {formatFechaCorta(
                        fechasVisibles[fechasVisibles.length - 1]
                      )}
                    </strong>{" "}
                    ({fechasVisibles.length} de {grilla.fechas.length} fechas)
                  </>
                )}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {!verTodasFechas && ventana.hayMasFechas && (
                  <div className="inline-flex items-center gap-1 md:hidden">
                    <button
                      type="button"
                      data-testid="btn-mobile-fechas-anteriores"
                      onClick={handleFechasAnteriores}
                      disabled={ventana.anterioresOcultas === 0}
                      aria-label={
                        ventana.anterioresOcultas > 0
                          ? `Ver fechas anteriores (${ventana.anterioresOcultas} ocultas)`
                          : "Sin fechas anteriores"
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-brand-bg/70 px-2.5 py-1.5 font-medium text-[#0F172A] hover:border-brand-primary hover:text-brand-primary disabled:opacity-40 disabled:pointer-events-none transition-colors tabular-nums"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>
                        Ant.
                        {ventana.anterioresOcultas > 0
                          ? ` (${ventana.anterioresOcultas})`
                          : ""}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="btn-mobile-fechas-siguientes"
                      onClick={handleFechasSiguientes}
                      disabled={ventana.siguientesOcultas === 0}
                      aria-label={
                        ventana.siguientesOcultas > 0
                          ? `Ver fechas siguientes (${ventana.siguientesOcultas} ocultas)`
                          : "Sin fechas siguientes"
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-brand-bg/70 px-2.5 py-1.5 font-medium text-[#0F172A] hover:border-brand-primary hover:text-brand-primary disabled:opacity-40 disabled:pointer-events-none transition-colors tabular-nums"
                    >
                      <span>
                        Sig.
                        {ventana.siguientesOcultas > 0
                          ? ` (${ventana.siguientesOcultas})`
                          : ""}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {!verTodasFechas && !ventana.esVentanaInicial && (
                  <button
                    type="button"
                    data-testid="btn-fechas-hoy"
                    onClick={handleIrAHoy}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary transition-colors"
                  >
                    Ir a hoy
                  </button>
                )}

                <button
                  type="button"
                  data-testid="toggle-todas-fechas"
                  aria-pressed={verTodasFechas}
                  onClick={() => setVerTodasFechas((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors tabular-nums ${
                    verTodasFechas
                      ? "border-brand-primary bg-brand-primary-soft text-brand-primary"
                      : "border-brand-primary/30 bg-white text-brand-primary hover:bg-brand-primary-soft/60"
                  }`}
                >
                  <Columns3 className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {verTodasFechas
                      ? `Ver ${LIMITE_FECHAS_RESUMIDAS_ASISTENCIA} fechas`
                      : `Ver todas (${grilla.fechas.length})`}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Grilla Desktop / Tablet */}
          <StickyScrollTable>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-brand-bg text-xs text-[#475569]">
                  <th className="sticky left-0 z-10 bg-brand-bg px-4 py-3 font-semibold text-[#0F172A] min-w-[190px] border-r border-[#E2E8F0]">
                    Alumno
                  </th>
                  {mostrarFlechasLaterales && (
                    <th className="w-16 min-w-[64px] p-1 text-center border-r border-[#E2E8F0] bg-brand-bg">
                      <button
                        type="button"
                        data-testid="btn-fechas-anteriores"
                        onClick={handleFechasAnteriores}
                        disabled={ventana.anterioresOcultas === 0}
                        title={
                          ventana.anterioresOcultas > 0
                            ? `Ver 2 fechas anteriores (${ventana.anterioresOcultas} anteriores ocultas)`
                            : "Ya estás en la primera fecha del cuatrimestre"
                        }
                        aria-label={
                          ventana.anterioresOcultas > 0
                            ? `Ver fechas anteriores (${ventana.anterioresOcultas} ocultas)`
                            : "Sin fechas anteriores"
                        }
                        className="inline-flex w-full items-center justify-center gap-0.5 rounded-md border border-brand-primary/30 bg-white px-1.5 py-1.5 text-xs font-semibold text-brand-primary shadow-2xs hover:bg-brand-primary-soft disabled:border-[#E2E8F0] disabled:bg-slate-100/70 disabled:text-slate-300 disabled:shadow-none disabled:cursor-not-allowed transition-colors tabular-nums"
                      >
                        <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
                        {ventana.anterioresOcultas > 0 && (
                          <span>{ventana.anterioresOcultas}</span>
                        )}
                      </button>
                    </th>
                  )}
                  {fechasVisibles.map((f) => {
                    const sinClase = grilla.diasSinClase[f];
                    const meta = sinClase ? MOTIVO_SIN_CLASE_META[sinClase.motivo] : null;
                    const tooltip = sinClase
                      ? `${formatFechaArgentina(f)} — Sin clase: ${meta!.label}${
                          sinClase.observacion ? ` (${sinClase.observacion})` : ""
                        }. Clic para editar o restaurar.`
                      : `${formatFechaArgentina(f)} — Clic para marcar día sin clase`;
                    return (
                      <th
                        key={f}
                        className={`p-1 text-center font-medium tabular-nums min-w-[60px] border-r border-[#E2E8F0] ${
                          sinClase ? "bg-slate-200/80 text-[#475569]" : ""
                        }`}
                      >
                          <button
                            type="button"
                            onClick={() => openSinClaseModal(f)}
                            title={tooltip}
                            aria-label={`Configurar clase ${f}`}
                            data-testid={`fecha-header-${f}`}
                            className="w-full rounded-md px-1 py-1 hover:bg-white/70 transition-colors flex flex-col items-center leading-tight"
                          >
                            <span>{formatFechaCorta(f)}</span>
                            {meta && (
                              <span className="mt-0.5 rounded bg-slate-300/80 px-1 py-0.5 text-[10px] font-semibold text-[#0F172A]">
                                {meta.shortLabel}
                              </span>
                            )}
                          </button>
                        </th>
                      );
                    })}
                    {mostrarFlechasLaterales && (
                      <th className="w-16 min-w-[64px] p-1 text-center border-r border-[#E2E8F0] bg-brand-bg">
                        <button
                          type="button"
                          data-testid="btn-fechas-siguientes"
                          onClick={handleFechasSiguientes}
                          disabled={ventana.siguientesOcultas === 0}
                          title={
                            ventana.siguientesOcultas > 0
                              ? `Ver 2 fechas siguientes (${ventana.siguientesOcultas} siguientes ocultas)`
                              : "Ya estás en la última fecha del cuatrimestre"
                          }
                          aria-label={
                            ventana.siguientesOcultas > 0
                              ? `Ver fechas siguientes (${ventana.siguientesOcultas} ocultas)`
                              : "Sin fechas siguientes"
                          }
                          className="inline-flex w-full items-center justify-center gap-0.5 rounded-md border border-brand-primary/30 bg-white px-1.5 py-1.5 text-xs font-semibold text-brand-primary shadow-2xs hover:bg-brand-primary-soft disabled:border-[#E2E8F0] disabled:bg-slate-100/70 disabled:text-slate-300 disabled:shadow-none disabled:cursor-not-allowed transition-colors tabular-nums"
                        >
                          {ventana.siguientesOcultas > 0 && (
                            <span>{ventana.siguientesOcultas}</span>
                          )}
                          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                        </button>
                      </th>
                    )}
                    <th
                      data-testid="header-ausentes"
                      className="bg-brand-bg px-3 py-2.5 text-center font-semibold text-[#0F172A] min-w-[96px]"
                    >
                      Ausentes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {grilla.alumnos.map((al) => {
                    let countA = 0;
                    for (const f of grilla.fechas) {
                      if (f in grilla.diasSinClase) continue;
                      const st = getCellState(al.alumnoId, f, al.porFecha[f]);
                      if (st === "AUSENTE") countA++;
                    }

                    return (
                      <tr key={al.alumnoId} className="hover:bg-slate-50/70">
                        <td className="sticky left-0 z-10 bg-white px-4 py-2.5 font-medium text-[#0F172A] border-r border-[#E2E8F0]">
                          {al.apellido}, {al.nombre}
                        </td>
                        {mostrarFlechasLaterales && (
                          <td className="w-16 px-1 py-1.5 text-center border-r border-[#E2E8F0] bg-slate-50/60 text-xs text-slate-400 select-none">
                            {ventana.anterioresOcultas > 0 ? "⋯" : ""}
                          </td>
                        )}
                        {fechasVisibles.map((f) => {
                          const sinClase = grilla.diasSinClase[f];
                          if (sinClase) {
                            const meta = MOTIVO_SIN_CLASE_META[sinClase.motivo];
                            return (
                              <td
                                key={f}
                                className="bg-slate-100/80 px-1.5 py-1.5 text-center border-r border-[#E2E8F0]"
                              >
                                <span
                                  data-testid={`sin-clase-${al.alumnoId}-${f}`}
                                  title={`Sin clase: ${meta.label}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-slate-100 text-xs font-semibold text-slate-400 select-none"
                                >
                                  —
                                </span>
                              </td>
                            );
                          }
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
                        {mostrarFlechasLaterales && (
                          <td className="w-16 px-1 py-1.5 text-center border-r border-[#E2E8F0] bg-slate-50/60 text-xs text-slate-400 select-none">
                            {ventana.siguientesOcultas > 0 ? "⋯" : ""}
                          </td>
                        )}
                        <td
                          data-testid={`total-ausentes-${al.alumnoId}`}
                          className={`bg-brand-bg px-3 py-2 text-center text-sm tabular-nums ${
                            countA > 0
                              ? "text-brand-alert-text font-semibold"
                              : "text-[#475569] font-medium"
                          }`}
                        >
                          {countA}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
          </StickyScrollTable>

          {/* Vista Mobile (< 768px) */}
          <div className="space-y-3 md:hidden">
            {grilla.alumnos.map((al) => {
              let countA = 0;
              for (const f of grilla.fechas) {
                if (f in grilla.diasSinClase) continue;
                const st = getCellState(al.alumnoId, f, al.porFecha[f]);
                if (st === "AUSENTE") countA++;
              }

              return (
                <div
                  key={al.alumnoId}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-[#0F172A]">
                      {al.apellido}, {al.nombre}
                    </h3>
                    <span
                      data-testid={`mobile-total-ausentes-${al.alumnoId}`}
                      className={`text-xs tabular-nums ${
                        countA > 0
                          ? "text-brand-alert-text font-semibold"
                          : "text-[#475569] font-medium"
                      }`}
                    >
                      Ausentes: {countA}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {fechasVisibles.map((f) => {
                      const sinClase = grilla.diasSinClase[f];
                      if (sinClase) {
                        const meta = MOTIVO_SIN_CLASE_META[sinClase.motivo];
                        return (
                          <span
                            key={f}
                            data-testid={`sin-clase-mobile-${al.alumnoId}-${f}`}
                            title={`Sin clase: ${meta.label}`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-slate-100 px-2 py-1 text-xs font-medium text-slate-400 tabular-nums select-none"
                          >
                            <span>{formatFechaCorta(f)}</span>
                            <span className="font-bold">—</span>
                          </span>
                        );
                      }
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
              );
            })}
          </div>
        </>
      )}

      {/* Modal de configuración de Día sin clase */}
      <CrudModal
        open={sinClaseModalOpen}
        title="Día sin clase"
        onClose={closeSinClaseModal}
        maxWidth="md"
      >
        <form onSubmit={handleGuardarSinClase} className="space-y-4">
          <p className="text-xs text-[#475569]">
            Los días marcados sin clase se descuentan automáticamente de las clases efectivas y no
            computan asistencia ni inasistencia para los alumnos.
          </p>

          {modalError && (
            <div
              role="alert"
              className="rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-3 py-2 text-sm text-brand-alert-text"
            >
              {modalError}
            </div>
          )}

          <div>
            <label htmlFor="sin-clase-fecha" className="block text-sm font-medium text-[#0F172A]">
              Fecha de cursada *
            </label>
            <select
              id="sin-clase-fecha"
              required
              value={selectedFecha}
              onChange={(e) => syncFechaFields(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
            >
              {grilla.fechas.map((f) => {
                const sc = grilla.diasSinClase[f];
                const suffix = sc
                  ? ` — Sin clase (${MOTIVO_SIN_CLASE_META[sc.motivo].label})`
                  : "";
                return (
                  <option key={f} value={f}>
                    {formatFechaArgentina(f)}
                    {suffix}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label htmlFor="sin-clase-motivo" className="block text-sm font-medium text-[#0F172A]">
              Motivo *
            </label>
            <select
              id="sin-clase-motivo"
              required
              value={selectedMotivo}
              onChange={(e) => setSelectedMotivo(e.target.value as MotivoSinClaseValue)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
            >
              {MOTIVOS_SIN_CLASE.map((m) => (
                <option key={m} value={m}>
                  {MOTIVO_SIN_CLASE_META[m].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sin-clase-obs" className="block text-sm font-medium text-[#0F172A]">
              Observación (opcional)
            </label>
            <input
              id="sin-clase-obs"
              type="text"
              maxLength={200}
              value={selectedObs}
              onChange={(e) => setSelectedObs(e.target.value)}
              placeholder="Ej. Licencia médica / Feriado nacional"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {isSelectedSinClase ? (
              <button
                type="button"
                onClick={handleRestaurarClase}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-alert/40 px-3 py-2 text-sm font-medium text-brand-alert-text hover:bg-brand-alert-soft disabled:opacity-60"
              >
                <RotateCcw className="h-4 w-4" />
                Restaurar clase
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeSinClaseModal}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
              >
                {isPending
                  ? "Guardando..."
                  : isSelectedSinClase
                    ? "Guardar cambios"
                    : "Marcar sin clase"}
              </button>
            </div>
          </div>
        </form>
      </CrudModal>
      <ImportarAlumnosModal
        cursoId={cursoId}
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />
    </div>
  );
}
