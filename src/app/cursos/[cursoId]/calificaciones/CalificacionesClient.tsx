"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import {
  Eye,
  EyeOff,
  FileSpreadsheet,
  FolderTree,
  Pencil,
  Plus,
  Save,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  actualizarContenidoAction,
  agregarUnidadCursoAction,
  crearAlumnoAction,
  crearContenidoAction,
  crearNapCursoAction,
  crearTipoActividadAction,
  eliminarContenidoAction,
  guardarCalificacionAction,
  guardarCalificacionCuatrimestreAction,
} from "@/app/actions";
import { EstructuraContenidosModal } from "@/components/EstructuraContenidosModal";
import { ImportarAlumnosModal } from "@/components/ImportarAlumnosModal";
import { StickyScrollTable } from "@/components/StickyScrollTable";
import {
  obtenerRangoColorCalificacion,
  obtenerRangoColorIntermedio,
  type RangoColorCalificacion,
  type ResumenCuatrimestreAlumno,
} from "@/lib/domain/calificaciones";
import {
  deducirCuatrimestre,
  formatFechaArgentina,
  formatFechaCorta,
  type RangoCicloLectivo,
} from "@/lib/domain/ciclo-lectivo";
import { aNumeroRomano } from "@/lib/domain/romanos";
import type {
  ContenidoGrilla,
  GrillaCalificacionesCurso,
} from "@/lib/services/contents-and-grading";

interface UnidadOption {
  id: string;
  numero: number;
}

interface TipoOption {
  id: string;
  nombre: string;
}

interface NapOption {
  id: string;
  codigo: string;
  descripcion: string;
}

function parseNotaInput(raw: string): number | null {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function inputClassesPorRango(rango: RangoColorCalificacion): string {
  if (rango === "ROJO") {
    return "border-brand-alert/40 bg-brand-alert-soft/60 text-brand-alert-text font-semibold";
  }
  if (rango === "VERDE") {
    return "border-brand-support/50 bg-brand-support-soft/70 text-brand-support-text font-semibold";
  }
  if (rango === "AZUL") {
    return "border-brand-primary/40 bg-brand-primary-soft/70 text-brand-primary font-semibold";
  }
  return "border-[#E2E8F0] bg-white text-[#0F172A]";
}

function formatCalificacionInput(nota: number | null): string {
  if (nota === null) return "";
  if (nota === 0) return "0";
  return nota.toFixed(2);
}

function textClassValorRango(rango: RangoColorCalificacion): string {
  if (rango === "ROJO") return "text-brand-alert-text font-semibold";
  if (rango === "VERDE") return "text-brand-support-text font-semibold";
  if (rango === "AZUL") return "text-brand-primary font-semibold";
  return "text-[#475569]";
}

export function CalificacionesClient({
  cursoId,
  cicloRangos,
  unidadesIniciales,
  tiposIniciales,
  napsIniciales,
  grilla,
}: {
  cursoId: string;
  cicloRangos: RangoCicloLectivo;
  unidadesIniciales: UnidadOption[];
  tiposIniciales: TipoOption[];
  napsIniciales: NapOption[];
  grilla: GrillaCalificacionesCurso;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [cuatrimestre, setCuatrimestre] = useState<1 | 2>(1);
  const [mostrarPromedio, setMostrarPromedio] = useState(false);
  const [showAddContenido, setShowAddContenido] = useState(false);
  const [showAddAlumno, setShowAddAlumno] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [estructuraModalOpen, setEstructuraModalOpen] = useState(false);
  const [alApellido, setAlApellido] = useState("");
  const [alNombre, setAlNombre] = useState("");
  const [alDocumento, setAlDocumento] = useState("");

  // Listas locales sincronizadas para alta al vuelo sin perder estado del form
  const [unidades, setUnidades] = useState<UnidadOption[]>(unidadesIniciales);
  const [tipos, setTipos] = useState<TipoOption[]>(tiposIniciales);
  const [naps, setNaps] = useState<NapOption[]>(napsIniciales);

  // Form de contenido (alta y edición)
  const [editingContenidoId, setEditingContenidoId] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState(String(cicloRangos.c1Inicio).slice(0, 10));
  const [unidadId, setUnidadId] = useState(unidadesIniciales[0]?.id ?? "");
  const [tipoActividadId, setTipoActividadId] = useState(tiposIniciales[0]?.id ?? "");
  const [napId, setNapId] = useState(napsIniciales[0]?.id ?? "");

  // Inline creation toggles
  const [showNewTipo, setShowNewTipo] = useState(false);
  const [nuevoTipoNombre, setNuevoTipoNombre] = useState("");
  const [showNewNap, setShowNewNap] = useState(false);
  const [nuevoNapCodigo, setNuevoNapCodigo] = useState("");
  const [nuevoNapDesc, setNuevoNapDesc] = useState("");

  const [notaDraft, setNotaDraft] = useState<Record<string, string>>({});
  const [califDraft, setCalifDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCalifDraft({});
  }, [grilla]);

  // Tarjeta flotante al pararse sobre el encabezado de una columna de contenido
  const [hoveredCol, setHoveredCol] = useState<{
    id: string;
    top: number;
    left: number;
  } | null>(null);
  const hoveredAnchorRef = useRef<{ id: string; el: HTMLElement } | null>(null);
  const closeHoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelCloseHover = () => {
    if (closeHoverTimerRef.current) {
      clearTimeout(closeHoverTimerRef.current);
      closeHoverTimerRef.current = null;
    }
  };

  const scheduleCloseHover = () => {
    cancelCloseHover();
    closeHoverTimerRef.current = setTimeout(() => {
      hoveredAnchorRef.current = null;
      setHoveredCol(null);
    }, 180);
  };

  const computeCardPosition = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const cardWidth = 288;
    const maxLeft = Math.max(12, window.innerWidth - cardWidth - 12);
    const left = Math.min(Math.max(12, rect.left), maxLeft);
    const top = rect.bottom + 6;
    return { rect, top, left };
  };

  const openHoverCard = (contenidoId: string, el: HTMLElement) => {
    cancelCloseHover();
    hoveredAnchorRef.current = { id: contenidoId, el };
    const { top, left } = computeCardPosition(el);
    setHoveredCol({ id: contenidoId, top, left });
  };

  useEffect(() => {
    const handleScroll = () => {
      const anchor = hoveredAnchorRef.current;
      if (!anchor || !anchor.el.isConnected) {
        setHoveredCol(null);
        return;
      }
      const { rect, top, left } = computeCardPosition(anchor.el);
      if (
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth
      ) {
        hoveredAnchorRef.current = null;
        setHoveredCol(null);
        return;
      }
      setHoveredCol({ id: anchor.id, top, left });
    };
    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll, { capture: true });
      if (closeHoverTimerRef.current) {
        clearTimeout(closeHoverTimerRef.current);
      }
    };
  }, []);

  const cuatrimestreDeducido = fecha
    ? deducirCuatrimestre(fecha, cicloRangos)
    : null;

  const contenidosActuales: ContenidoGrilla[] =
    cuatrimestre === 1 ? grilla.contenidosC1 : grilla.contenidosC2;

  const hoveredContenido = hoveredCol
    ? contenidosActuales.find((c) => c.id === hoveredCol.id) ?? null
    : null;

  const handleAgregarUnidad = () => {
    setError(null);
    startTransition(async () => {
      const res = await agregarUnidadCursoAction(cursoId);
      if (!res.ok || !res.data) {
        setError(res.error ?? "No se pudo agregar la unidad.");
        return;
      }
      const nueva = { id: res.data.id, numero: res.data.numero };
      setUnidades((prev) => [...prev, nueva]);
      setUnidadId(nueva.id);
      router.refresh();
    });
  };

  const handleCrearTipo = () => {
    if (!nuevoTipoNombre.trim()) return;
    setError(null);
    startTransition(async () => {
      const res = await crearTipoActividadAction({
        nombre: nuevoTipoNombre,
        cursoId,
      });
      if (!res.ok || !res.data) {
        setError(res.error ?? "No se pudo crear el tipo de actividad.");
        return;
      }
      setTipos((prev) => [...prev, res.data!]);
      setTipoActividadId(res.data.id);
      setNuevoTipoNombre("");
      setShowNewTipo(false);
      router.refresh();
    });
  };

  const handleCrearNap = () => {
    if (!nuevoNapCodigo.trim() || !nuevoNapDesc.trim()) return;
    setError(null);
    startTransition(async () => {
      const res = await crearNapCursoAction({
        cursoId,
        codigo: nuevoNapCodigo,
        descripcion: nuevoNapDesc,
      });
      if (!res.ok || !res.data) {
        setError(res.error ?? "No se pudo crear el NAP.");
        return;
      }
      setNaps((prev) => [...prev, res.data!]);
      setNapId(res.data.id);
      setNuevoNapCodigo("");
      setNuevoNapDesc("");
      setShowNewNap(false);
      router.refresh();
    });
  };

  const handleCrearAlumno = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await crearAlumnoAction({
        cursoId,
        apellido: alApellido,
        nombre: alNombre,
        documento: alDocumento,
      });
      if (!res.ok) {
        setError(res.error ?? "No se pudo agregar el alumno.");
        return;
      }
      setAlApellido("");
      setAlNombre("");
      setAlDocumento("");
      setShowAddAlumno(false);
      router.refresh();
    });
  };

  const openCreateContenido = () => {
    setError(null);
    setEditingContenidoId(null);
    setNombre("");
    setFecha(
      String(cuatrimestre === 2 ? cicloRangos.c2Inicio : cicloRangos.c1Inicio).slice(
        0,
        10
      )
    );
    setUnidadId(unidades[0]?.id ?? "");
    setTipoActividadId(tipos[0]?.id ?? "");
    setNapId(naps[0]?.id ?? "");
    setShowNewTipo(false);
    setShowNewNap(false);
    setShowAddContenido(true);
  };

  const openEditContenido = (c: ContenidoGrilla) => {
    setError(null);
    setEditingContenidoId(c.id);
    setNombre(c.nombre);
    setFecha(c.fechaIso);
    setUnidadId(c.unidadId);
    setTipoActividadId(c.tipoActividadId);
    setNapId(c.napId);
    setShowNewTipo(false);
    setShowNewNap(false);
    setShowAddContenido(true);
  };

  const closeContenidoForm = () => {
    setShowAddContenido(false);
    setEditingContenidoId(null);
    setShowNewTipo(false);
    setShowNewNap(false);
  };

  const handleCrearContenido = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const payload = {
        cursoId,
        nombre,
        fecha,
        unidadId,
        tipoActividadId,
        napId,
      };
      const res = editingContenidoId
        ? await actualizarContenidoAction(editingContenidoId, payload)
        : await crearContenidoAction(payload);
      if (!res.ok) {
        setError(
          res.error ??
            (editingContenidoId
              ? "No se pudo actualizar el contenido."
              : "No se pudo crear el contenido.")
        );
        return;
      }
      const ded = deducirCuatrimestre(fecha, cicloRangos);
      if (ded === 1 || ded === 2) {
        setCuatrimestre(ded);
      }
      setNombre("");
      setEditingContenidoId(null);
      setShowAddContenido(false);
      router.refresh();
    });
  };

  const handleEliminarContenido = (id: string) => {
    setError(null);
    startTransition(async () => {
      await eliminarContenidoAction(id, cursoId);
      router.refresh();
    });
  };

  const handleGuardarNota = (
    alumnoId: string,
    contenidoId: string,
    raw: string
  ) => {
    setError(null);
    const trimmed = raw.trim().replace(",", ".");
    startTransition(async () => {
      if (trimmed === "") {
        await guardarCalificacionAction({
          alumnoId,
          contenidoId,
          cursoId,
          nota: null,
        });
        setCalifDraft((prev) => {
          const next = { ...prev };
          delete next[`${alumnoId}:C${cuatrimestre}`];
          delete next[`m:${alumnoId}:C${cuatrimestre}`];
          return next;
        });
        router.refresh();
        return;
      }
      const nota = Number(trimmed);
      const res = await guardarCalificacionAction({
        alumnoId,
        contenidoId,
        cursoId,
        nota,
      });
      if (!res.ok) {
        setError(
          res.error ??
            "La nota debe estar entre 1 y 10 con decimales .00, .25, .50 o .75."
        );
        return;
      }
      setNotaDraft((prev) => ({
        ...prev,
        [`${alumnoId}:${contenidoId}`]: nota.toFixed(2),
        [`m:${alumnoId}:${contenidoId}`]: nota.toFixed(2),
      }));
      setCalifDraft((prev) => {
        const next = { ...prev };
        delete next[`${alumnoId}:C${cuatrimestre}`];
        delete next[`m:${alumnoId}:C${cuatrimestre}`];
        return next;
      });
      router.refresh();
    });
  };

  const handleGuardarCalificacionCuatrimestre = (
    alumnoId: string,
    cuat: 1 | 2,
    draftKey: string,
    resumenActual: ResumenCuatrimestreAlumno
  ) => {
    if (!(draftKey in califDraft)) return;

    const raw = califDraft[draftKey];
    const trimmed = raw.trim().replace(",", ".");
    const serverDisplay = formatCalificacionInput(resumenActual.calificacion);

    if (trimmed === serverDisplay) {
      setCalifDraft((prev) => {
        const next = { ...prev };
        delete next[draftKey];
        return next;
      });
      return;
    }

    setError(null);
    startTransition(async () => {
      if (trimmed === "") {
        if (!resumenActual.esManual) {
          setCalifDraft((prev) => {
            const next = { ...prev };
            delete next[draftKey];
            return next;
          });
          return;
        }
        const res = await guardarCalificacionCuatrimestreAction({
          alumnoId,
          cursoId,
          cuatrimestre: cuat,
          nota: null,
        });
        if (!res.ok) {
          setError(res.error ?? "No se pudo restablecer la calificación.");
          return;
        }
        setCalifDraft((prev) => {
          const next = { ...prev };
          delete next[`${alumnoId}:C${cuat}`];
          delete next[`m:${alumnoId}:C${cuat}`];
          return next;
        });
        router.refresh();
        return;
      }

      const nota = Number(trimmed);
      const res = await guardarCalificacionCuatrimestreAction({
        alumnoId,
        cursoId,
        cuatrimestre: cuat,
        nota,
      });
      if (!res.ok) {
        setError(
          res.error ??
            "La calificación debe estar entre 1 y 10 con decimales .00, .25, .50 o .75."
        );
        return;
      }
      setCalifDraft((prev) => ({
        ...prev,
        [`${alumnoId}:C${cuat}`]: nota.toFixed(2),
        [`m:${alumnoId}:C${cuat}`]: nota.toFixed(2),
      }));
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      {/* Barra superior de la Grilla */}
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
            1.º Cuatrimestre ({grilla.contenidosC1.length} contenidos)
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
            2.º Cuatrimestre ({grilla.contenidosC2.length} contenidos)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="toggle-promedio"
            aria-pressed={mostrarPromedio}
            onClick={() => setMostrarPromedio((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
              mostrarPromedio
                ? "border-brand-primary bg-brand-primary-soft text-brand-primary"
                : "border-[#E2E8F0] bg-white text-[#475569] hover:border-brand-primary hover:text-brand-primary"
            }`}
          >
            {mostrarPromedio ? (
              <>
                <EyeOff className="h-4 w-4" />
                Ocultar promedio
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                Mostrar promedio
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setEstructuraModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary transition-colors"
          >
            <FolderTree className="h-4 w-4" />
            Ver estructura
          </button>
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Importar alumnos
          </button>
          <button
            type="button"
            onClick={() => setShowAddAlumno((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-primary px-3.5 py-2 text-sm font-medium text-brand-primary hover:bg-brand-primary-soft"
          >
            <UserPlus className="h-4 w-4" />
            Agregar alumno
          </button>
          <button
            type="button"
            onClick={() => {
              if (showAddContenido && !editingContenidoId) {
                closeContenidoForm();
              } else {
                openCreateContenido();
              }
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover"
          >
            {showAddContenido && !editingContenidoId ? (
              <>
                <X className="h-4 w-4" />
                Cerrar formulario
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Agregar contenido
              </>
            )}
          </button>
        </div>
      </div>

      {showAddAlumno && (
        <form
          onSubmit={handleCrearAlumno}
          className="max-w-3xl rounded-xl border border-brand-primary/30 bg-white p-4 space-y-3"
        >
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Alta rápida de alumno (queda disponible también en Asistencias)
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="cal-al-apellido" className="block text-xs font-medium text-[#0F172A]">
                Apellido *
              </label>
              <input
                id="cal-al-apellido"
                required
                value={alApellido}
                onChange={(e) => setAlApellido(e.target.value)}
                placeholder="Ej. Gómez"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cal-al-nombre" className="block text-xs font-medium text-[#0F172A]">
                Nombre *
              </label>
              <input
                id="cal-al-nombre"
                required
                value={alNombre}
                onChange={(e) => setAlNombre(e.target.value)}
                placeholder="Ej. Sofía"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cal-al-dni" className="block text-xs font-medium text-[#0F172A]">
                DNI (opcional)
              </label>
              <input
                id="cal-al-dni"
                value={alDocumento}
                onChange={(e) => setAlDocumento(e.target.value)}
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

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-4 py-2.5 text-sm text-[#92400E]"
        >
          {error}
        </div>
      )}

      {/* Panel inline para agregar contenido directamente en la grilla */}
      {showAddContenido && (
        <form
          onSubmit={handleCrearContenido}
          className="max-w-3xl rounded-xl border border-brand-primary/30 bg-white p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#0F172A]">
              {editingContenidoId ? "Editar contenido" : "Nuevo contenido a calificar"}
            </h2>
            <span className="rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-xs font-medium text-brand-primary">
              {cuatrimestreDeducido === 1
                ? "Se asignará a 1.º Cuatrimestre (C1)"
                : cuatrimestreDeducido === 2
                  ? "Se asignará a 2.º Cuatrimestre (C2)"
                  : "Fuera de fechas de C1/C2"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="cont-nombre" className="block text-sm font-medium text-[#0F172A]">
                Nombre del contenido *
              </label>
              <input
                id="cont-nombre"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Relieve y climas de América"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="cont-fecha" className="block text-sm font-medium text-[#0F172A]">
                Fecha en que se vio *
              </label>
              <input
                id="cont-fecha"
                type="date"
                required
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
              />
            </div>

            {/* Unidad romana + botón agregar siguiente unidad */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="cont-unidad" className="block text-sm font-medium text-[#0F172A]">
                  Unidad (romanos) *
                </label>
                <button
                  type="button"
                  onClick={handleAgregarUnidad}
                  disabled={isPending}
                  className="text-xs font-medium text-brand-primary hover:text-brand-primary-hover"
                >
                  + Agregar unidad ({aNumeroRomano(unidades.length + 1)})
                </button>
              </div>
              <select
                id="cont-unidad"
                required
                value={unidadId}
                onChange={(e) => setUnidadId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
              >
                {unidades.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unidad {aNumeroRomano(u.numero)}
                  </option>
                ))}
              </select>
            </div>

            {/* Tipo de actividad único + crear nuevo */}
            <div className="sm:col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="cont-tipo" className="block text-sm font-medium text-[#0F172A]">
                  Tipo de actividad *
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewTipo((p) => !p)}
                  className="text-xs font-medium text-brand-primary hover:text-brand-primary-hover"
                >
                  {showNewTipo ? "Cancelar" : "+ Nuevo tipo de actividad"}
                </button>
              </div>
              <select
                id="cont-tipo"
                required
                value={tipoActividadId}
                onChange={(e) => setTipoActividadId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
              >
                {tipos.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                  </option>
                ))}
              </select>
              {showNewTipo && (
                <div className="flex gap-2">
                  <input
                    aria-label="Nombre del nuevo tipo de actividad"
                    value={nuevoTipoNombre}
                    onChange={(e) => setNuevoTipoNombre(e.target.value)}
                    placeholder="Ej. Proyecto grupal"
                    className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleCrearTipo}
                    disabled={isPending}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-900"
                  >
                    Guardar tipo
                  </button>
                </div>
              )}
            </div>

            {/* NAP del curso + crear nuevo */}
            <div className="sm:col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="cont-nap" className="block text-sm font-medium text-[#0F172A]">
                  NAP *
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewNap((p) => !p)}
                  className="text-xs font-medium text-brand-primary hover:text-brand-primary-hover"
                >
                  {showNewNap ? "Cancelar" : "+ Nuevo NAP"}
                </button>
              </div>
              <select
                id="cont-nap"
                required
                value={napId}
                onChange={(e) => setNapId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
              >
                <option value="">Seleccionar NAP...</option>
                {naps.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.codigo} — {n.descripcion}
                  </option>
                ))}
              </select>
              {showNewNap && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    aria-label="Código del nuevo NAP"
                    value={nuevoNapCodigo}
                    onChange={(e) => setNuevoNapCodigo(e.target.value)}
                    placeholder="Ej. NAP 3"
                    className="sm:col-span-3 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm"
                  />
                  <input
                    aria-label="Descripción del nuevo NAP"
                    value={nuevoNapDesc}
                    onChange={(e) => setNuevoNapDesc(e.target.value)}
                    placeholder="Descripción del NAP"
                    className="sm:col-span-6 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleCrearNap}
                    disabled={isPending}
                    className="sm:col-span-3 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-900"
                  >
                    Guardar NAP
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={isPending || !napId}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
            >
              {editingContenidoId ? (
                <Save className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {isPending
                ? "Guardando..."
                : editingContenidoId
                  ? "Guardar cambios del contenido"
                  : "Guardar contenido en la grilla"}
            </button>
            <button
              type="button"
              onClick={closeContenidoForm}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Ayuda de regla de calificación */}
      <p className="text-xs text-[#475569] px-1">
        Notas válidas: <strong>1 a 10</strong> con decimales <strong>.00, .25, .50 o .75</strong>. Colores:{" "}
        <strong className="text-brand-alert-text">&lt; 4 rojo</strong> (TED),{" "}
        <strong className="text-brand-support-text">4 a &lt; 7 verde</strong> (TEP),{" "}
        <strong className="text-brand-primary">7 a 10 azul</strong> (TEA). Calificación C1/C2: nota máxima si todas son ≥ 7 o mínima (vacíos = 0) si alguna es &lt; 7; editable manualmente.
      </p>

      {/* Grilla Principal Alumno × Contenidos (siempre muestra los alumnos aunque haya 0 contenidos) */}
      {grilla.alumnos.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#475569]">
          Aún no hay alumnos en este curso. Usá <strong>Agregar alumno</strong> aquí o desde <strong>Asistencias</strong> para empezar.
        </div>
      ) : (
        <>
          {contenidosActuales.length === 0 && (
            <div className="rounded-lg border border-blue-100 bg-brand-primary-soft/70 px-4 py-2.5 text-xs text-[#1E40AF]">
              Todavía no hay contenidos cargados en el {cuatrimestre}.º Cuatrimestre. Usá <strong>Agregar contenido</strong> para sumar la primera columna evaluable.
            </div>
          )}
          {/* Desktop / Tablet */}
          <StickyScrollTable>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-brand-bg text-xs text-[#475569]">
                  <th className="sticky left-0 z-10 bg-brand-bg px-4 py-3 font-semibold text-[#0F172A] min-w-[210px] border-r border-[#E2E8F0]">
                    Alumno
                  </th>
                  {contenidosActuales.map((c) => (
                    <th
                      key={c.id}
                      tabIndex={0}
                      data-testid={`contenido-col-header-${c.id}`}
                      onMouseEnter={(e) => openHoverCard(c.id, e.currentTarget)}
                      onMouseLeave={scheduleCloseHover}
                      onFocus={(e) => openHoverCard(c.id, e.currentTarget)}
                      onBlur={scheduleCloseHover}
                      className="px-3 py-3 text-center font-semibold text-[#0F172A] min-w-[130px] max-w-[200px] border-r border-[#E2E8F0] align-middle cursor-default hover:bg-brand-primary-soft/60 focus:bg-brand-primary-soft/60 focus:outline-none transition-colors"
                    >
                      <span className="block truncate leading-snug">{c.nombre}</span>
                      <span className="mt-0.5 block text-[11px] font-normal text-[#475569] tabular-nums">
                        {formatFechaCorta(c.fechaIso)}
                      </span>
                    </th>
                  ))}
                    <th
                      data-testid={`header-calificacion-C${cuatrimestre}`}
                      className="bg-brand-bg px-3 py-3 text-center font-semibold text-[#0F172A] min-w-[135px] border-r border-[#E2E8F0] whitespace-nowrap"
                    >
                      Calificación C{cuatrimestre}
                    </th>
                    <th
                      data-testid={`header-intermedio-C${cuatrimestre}`}
                      className={`bg-brand-bg px-3 py-3 text-center font-semibold text-[#0F172A] min-w-[110px] whitespace-nowrap ${
                        mostrarPromedio ? "border-r border-[#E2E8F0]" : ""
                      }`}
                    >
                      Intermedio
                    </th>
                    {mostrarPromedio && (
                      <th
                        data-testid={`header-promedio-C${cuatrimestre}`}
                        className="bg-brand-bg px-3 py-3 text-center font-semibold text-[#0F172A] min-w-[110px] whitespace-nowrap"
                      >
                        Promedio
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {grilla.alumnos.map((al) => {
                    const resumen = cuatrimestre === 1 ? al.resumenC1 : al.resumenC2;
                    const califKey = `${al.alumnoId}:C${cuatrimestre}`;
                    const califVal =
                      califKey in califDraft
                        ? califDraft[califKey]
                        : formatCalificacionInput(resumen.calificacion);
                    const rangoCalifInput = obtenerRangoColorCalificacion(
                      parseNotaInput(califVal)
                    );
                    const rangoIntermedio = obtenerRangoColorIntermedio(
                      resumen.intermedio
                    );
                    const rangoProm = obtenerRangoColorCalificacion(
                      resumen.promedioExacto
                    );
                    return (
                      <tr key={al.alumnoId} className="hover:bg-slate-50/70">
                        <td className="sticky left-0 z-10 bg-white px-4 py-3 font-medium text-[#0F172A] border-r border-[#E2E8F0]">
                          {al.apellido}, {al.nombre}
                        </td>
                        {contenidosActuales.map((c) => {
                          const key = `${al.alumnoId}:${c.id}`;
                          const notaActual = al.notasPorContenido[c.id];
                          const val =
                            key in notaDraft
                              ? notaDraft[key]
                              : notaActual !== undefined
                                ? notaActual.toFixed(2)
                                : "";
                          const rangoInput = obtenerRangoColorCalificacion(
                            parseNotaInput(val)
                          );
                          return (
                            <td
                              key={c.id}
                              className="px-3 py-2 text-center border-r border-[#E2E8F0]"
                            >
                              <input
                                type="number"
                                step="0.25"
                                min={1}
                                max={10}
                                aria-label={`Nota de ${al.apellido} ${al.nombre} en ${c.nombre}`}
                                data-testid={`calif-${al.alumnoId}-${c.id}`}
                                data-grade-color={rangoInput.toLowerCase()}
                                value={val}
                                onChange={(e) =>
                                  setNotaDraft((prev) => ({
                                    ...prev,
                                    [key]: e.target.value,
                                  }))
                                }
                                onBlur={() =>
                                  handleGuardarNota(al.alumnoId, c.id, val)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") e.currentTarget.blur();
                                }}
                                placeholder="—"
                                className={`w-20 rounded-md border px-2 py-1 text-center text-sm tabular-nums focus:border-brand-primary focus:outline-none ${inputClassesPorRango(
                                  rangoInput
                                )}`}
                              />
                            </td>
                          );
                        })}
                        <td
                          data-testid={`celda-calificacion-${al.alumnoId}-C${cuatrimestre}`}
                          className="bg-brand-bg/60 px-3 py-2 text-center border-r border-[#E2E8F0]"
                        >
                          <input
                            type="number"
                            step="0.25"
                            min={0}
                            max={10}
                            aria-label={`Calificación C${cuatrimestre} de ${al.apellido} ${al.nombre}`}
                            data-testid={`calificacion-cuatrimestre-${al.alumnoId}-C${cuatrimestre}`}
                            data-grade-color={rangoCalifInput.toLowerCase()}
                            data-is-manual={resumen.esManual ? "true" : "false"}
                            value={califVal}
                            onChange={(e) =>
                              setCalifDraft((prev) => ({
                                ...prev,
                                [califKey]: e.target.value,
                              }))
                            }
                            onBlur={() =>
                              handleGuardarCalificacionCuatrimestre(
                                al.alumnoId,
                                cuatrimestre,
                                califKey,
                                resumen
                              )
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.currentTarget.blur();
                              } else if (e.key === "Escape") {
                                setCalifDraft((prev) => {
                                  const next = { ...prev };
                                  delete next[califKey];
                                  return next;
                                });
                              }
                            }}
                            placeholder="—"
                            className={`w-20 rounded-md border px-2 py-1 text-center text-sm tabular-nums focus:border-brand-primary focus:outline-none ${inputClassesPorRango(
                              rangoCalifInput
                            )}`}
                          />
                        </td>
                        <td
                          data-testid={`celda-intermedio-${al.alumnoId}-C${cuatrimestre}`}
                          className={`bg-brand-bg/60 px-3 py-2.5 text-center ${
                            mostrarPromedio ? "border-r border-[#E2E8F0]" : ""
                          }`}
                        >
                          <span
                            data-testid={`intermedio-${al.alumnoId}-C${cuatrimestre}`}
                            data-grade-color={rangoIntermedio.toLowerCase()}
                            className={`text-sm tracking-wide ${textClassValorRango(
                              rangoIntermedio
                            )}`}
                          >
                            {resumen.intermedio || "—"}
                          </span>
                        </td>
                        {mostrarPromedio && (
                          <td
                            data-testid={`celda-promedio-${al.alumnoId}-C${cuatrimestre}`}
                            className="bg-brand-bg/60 px-3 py-2.5 text-center"
                          >
                            <span
                              data-testid={`promedio-exacto-${al.alumnoId}-C${cuatrimestre}`}
                              data-grade-color={rangoProm.toLowerCase()}
                              className={`text-sm tabular-nums ${textClassValorRango(
                                rangoProm
                              )}`}
                            >
                              {resumen.promedioExacto !== null
                                ? resumen.promedioExacto.toFixed(2)
                                : "—"}
                            </span>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
          </StickyScrollTable>

          {/* Mobile (< 768px): Contenidos del cuatrimestre (editar/eliminar) + Tarjetas por alumno */}
          {contenidosActuales.length > 0 && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-2 md:hidden">
              <p className="text-xs font-semibold text-[#475569]">
                Contenidos evaluados (C{cuatrimestre})
              </p>
              <div className="space-y-1.5">
                {contenidosActuales.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-brand-bg px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F172A] truncate">
                        {c.nombre}
                      </p>
                      <p className="text-[11px] text-[#475569] tabular-nums">
                        {formatFechaCorta(c.fechaIso)} · U.{c.unidadRomano} ·{" "}
                        {c.tipoActividadNombre} · {c.napCodigo}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditContenido(c)}
                        aria-label={`Editar contenido ${c.nombre}`}
                        className="rounded p-1.5 text-[#475569] hover:bg-white hover:text-brand-primary"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEliminarContenido(c.id)}
                        aria-label={`Eliminar contenido ${c.nombre}`}
                        className="rounded p-1.5 text-[#475569] hover:bg-brand-alert-soft hover:text-brand-alert-text"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mobile (< 768px): Tarjetas por alumno */}
          <div className="space-y-4 md:hidden">
            {grilla.alumnos.map((al) => {
              const resumen = cuatrimestre === 1 ? al.resumenC1 : al.resumenC2;
              const califKey = `m:${al.alumnoId}:C${cuatrimestre}`;
              const califVal =
                califKey in califDraft
                  ? califDraft[califKey]
                  : formatCalificacionInput(resumen.calificacion);
              const rangoCalifInput = obtenerRangoColorCalificacion(
                parseNotaInput(califVal)
              );
              const rangoIntermedio = obtenerRangoColorIntermedio(
                resumen.intermedio
              );
              const rangoProm = obtenerRangoColorCalificacion(
                resumen.promedioExacto
              );
              return (
                <div
                  key={al.alumnoId}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-[#0F172A]">
                      {al.apellido}, {al.nombre}
                    </h3>
                  </div>

                  {contenidosActuales.length > 0 && (
                    <div className="space-y-2">
                      {contenidosActuales.map((c) => {
                        const key = `m:${al.alumnoId}:${c.id}`;
                        const notaActual = al.notasPorContenido[c.id];
                        const val =
                          key in notaDraft
                            ? notaDraft[key]
                            : notaActual !== undefined
                              ? notaActual.toFixed(2)
                              : "";
                        const rangoInput = obtenerRangoColorCalificacion(
                          parseNotaInput(val)
                        );
                        return (
                          <div
                            key={c.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-brand-bg px-3 py-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0F172A] truncate">
                                {c.nombre}
                              </p>
                              <p className="text-[11px] text-[#475569] tabular-nums">
                                {formatFechaCorta(c.fechaIso)} · U.{c.unidadRomano} ·{" "}
                                {c.tipoActividadNombre} · {c.napCodigo}
                              </p>
                            </div>
                            <input
                              type="number"
                              step="0.25"
                              min={1}
                              max={10}
                              aria-label={`Nota mobile ${al.apellido} ${c.nombre}`}
                              data-grade-color={rangoInput.toLowerCase()}
                              value={val}
                              onChange={(e) =>
                                setNotaDraft((prev) => ({
                                  ...prev,
                                  [key]: e.target.value,
                                }))
                              }
                              onBlur={() =>
                                handleGuardarNota(al.alumnoId, c.id, val)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") e.currentTarget.blur();
                              }}
                              placeholder="1..10"
                              className={`w-20 shrink-0 rounded-md border px-2 py-1 text-center text-xs tabular-nums focus:border-brand-primary focus:outline-none ${inputClassesPorRango(
                                rangoInput
                              )}`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Resumen en orden: Calificación C#, Intermedio y Promedio (ocultable) */}
                  <div
                    className={`grid gap-2 border-t border-[#E2E8F0] pt-2.5 ${
                      mostrarPromedio ? "grid-cols-3" : "grid-cols-2"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1 rounded-lg border border-[#E2E8F0] bg-brand-bg/70 px-2 py-2">
                      <span className="text-[11px] font-medium text-[#475569]">
                        Calificación C{cuatrimestre}
                      </span>
                      <input
                        type="number"
                        step="0.25"
                        min={0}
                        max={10}
                        aria-label={`Calificación mobile C${cuatrimestre} ${al.apellido} ${al.nombre}`}
                        data-testid={`mobile-calificacion-cuatrimestre-${al.alumnoId}-C${cuatrimestre}`}
                        data-grade-color={rangoCalifInput.toLowerCase()}
                        data-is-manual={resumen.esManual ? "true" : "false"}
                        value={califVal}
                        onChange={(e) =>
                          setCalifDraft((prev) => ({
                            ...prev,
                            [califKey]: e.target.value,
                          }))
                        }
                        onBlur={() =>
                          handleGuardarCalificacionCuatrimestre(
                            al.alumnoId,
                            cuatrimestre,
                            califKey,
                            resumen
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.currentTarget.blur();
                          } else if (e.key === "Escape") {
                            setCalifDraft((prev) => {
                              const next = { ...prev };
                              delete next[califKey];
                              return next;
                            });
                          }
                        }}
                        placeholder="—"
                        className={`w-20 rounded-md border px-2 py-1 text-center text-xs tabular-nums focus:border-brand-primary focus:outline-none ${inputClassesPorRango(
                          rangoCalifInput
                        )}`}
                      />
                    </div>

                    <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] bg-brand-bg/70 px-2 py-2">
                      <span className="text-[11px] font-medium text-[#475569]">
                        Intermedio
                      </span>
                      <span
                        data-testid={`mobile-intermedio-${al.alumnoId}-C${cuatrimestre}`}
                        data-grade-color={rangoIntermedio.toLowerCase()}
                        className={`text-sm tracking-wide ${textClassValorRango(
                          rangoIntermedio
                        )}`}
                      >
                        {resumen.intermedio || "—"}
                      </span>
                    </div>

                    {mostrarPromedio && (
                      <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] bg-brand-bg/70 px-2 py-2">
                        <span className="text-[11px] font-medium text-[#475569]">
                          Promedio
                        </span>
                        <span
                          data-testid={`mobile-promedio-exacto-${al.alumnoId}-C${cuatrimestre}`}
                          data-grade-color={rangoProm.toLowerCase()}
                          className={`text-sm tabular-nums ${textClassValorRango(
                            rangoProm
                          )}`}
                        >
                          {resumen.promedioExacto !== null
                            ? resumen.promedioExacto.toFixed(2)
                            : "—"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {typeof document !== "undefined" &&
        hoveredCol &&
        hoveredContenido &&
        createPortal(
          <div
            data-testid="contenido-hover-card"
            onMouseEnter={cancelCloseHover}
            onMouseLeave={scheduleCloseHover}
            style={{ top: hoveredCol.top, left: hoveredCol.left }}
            className="fixed z-50 w-72 rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-lg space-y-2.5 text-left"
          >
            <p className="text-xs font-semibold text-[#0F172A] leading-snug">
              {hoveredContenido.nombre}
            </p>

            <div className="space-y-1.5 text-xs text-[#475569]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Fecha</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  {formatFechaArgentina(hoveredContenido.fechaIso)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Unidad</span>
                <span className="rounded bg-brand-primary-soft px-1.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                  Unidad {hoveredContenido.unidadRomano}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Actividad</span>
                <span className="font-medium text-[#0F172A]">
                  {hoveredContenido.tipoActividadNombre}
                </span>
              </div>
              <div className="border-t border-[#E2E8F0] pt-1.5">
                <span className="block text-[11px] font-semibold text-brand-primary font-mono">
                  {hoveredContenido.napCodigo}
                </span>
                <p className="mt-0.5 text-[11px] text-[#475569] leading-snug">
                  {hoveredContenido.napDescripcion}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 border-t border-[#E2E8F0] pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = hoveredContenido;
                  hoveredAnchorRef.current = null;
                  setHoveredCol(null);
                  openEditContenido(target);
                }}
                aria-label={`Editar contenido ${hoveredContenido.nombre}`}
                className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = hoveredContenido.id;
                  hoveredAnchorRef.current = null;
                  setHoveredCol(null);
                  handleEliminarContenido(targetId);
                }}
                aria-label={`Eliminar contenido ${hoveredContenido.nombre}`}
                className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] hover:border-brand-alert/40 hover:bg-brand-alert-soft hover:text-brand-alert-text transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar</span>
              </button>
            </div>
          </div>,
          document.body
        )}
      <ImportarAlumnosModal
        cursoId={cursoId}
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />
      <EstructuraContenidosModal
        open={estructuraModalOpen}
        onClose={() => setEstructuraModalOpen(false)}
        contenidosC1={grilla.contenidosC1}
        contenidosC2={grilla.contenidosC2}
        unidades={unidades}
        naps={naps}
        tipos={tipos}
      />
    </div>
  );
}
