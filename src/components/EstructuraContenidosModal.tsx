"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  FolderOpen,
  FolderTree,
  Layers,
  Tag,
} from "lucide-react";
import { CrudModal } from "@/components/CrudModal";
import { formatFechaCorta } from "@/lib/domain/ciclo-lectivo";
import {
  construirEstructuraContenidos,
  type AgrupacionEstructura,
  type AlcanceEstructura,
  type ContenidoEstructuraInput,
  type NapEstructuraInput,
  type TipoActividadEstructuraInput,
  type UnidadEstructuraInput,
} from "@/lib/domain/estructura-contenidos";

interface EstructuraContenidosModalProps {
  open: boolean;
  onClose: () => void;
  contenidosC1: ContenidoEstructuraInput[];
  contenidosC2: ContenidoEstructuraInput[];
  unidades: UnidadEstructuraInput[];
  naps: NapEstructuraInput[];
  tipos: TipoActividadEstructuraInput[];
}

const AGRUPACIONES: { id: AgrupacionEstructura; label: string }[] = [
  { id: "unidad", label: "Por Unidad" },
  { id: "nap", label: "Por NAP" },
  { id: "tipo", label: "Por Tipo de actividad" },
];

const ALCANCES: { id: AlcanceEstructura; label: string }[] = [
  { id: "todos", label: "Todo el año" },
  { id: 1, label: "1.º C" },
  { id: 2, label: "2.º C" },
];

export function EstructuraContenidosModal({
  open,
  onClose,
  contenidosC1,
  contenidosC2,
  unidades,
  naps,
  tipos,
}: EstructuraContenidosModalProps) {
  const [agrupacion, setAgrupacion] = useState<AgrupacionEstructura>("unidad");
  const [alcance, setAlcance] = useState<AlcanceEstructura>("todos");
  const [colapsados, setColapsados] = useState<Record<string, boolean>>({});

  const estructura = useMemo(
    () =>
      construirEstructuraContenidos({
        contenidosC1,
        contenidosC2,
        unidades,
        naps,
        tipos,
        agrupacion,
        alcance,
      }),
    [contenidosC1, contenidosC2, unidades, naps, tipos, agrupacion, alcance]
  );

  const idsExpandibles = useMemo(() => {
    const ids: string[] = [];
    for (const grupo of estructura.grupos) {
      if (grupo.vacio) continue;
      ids.push(grupo.id);
      for (const sub of grupo.subgrupos) {
        ids.push(`${grupo.id}::${sub.id}`);
      }
    }
    return ids;
  }, [estructura.grupos]);

  const todosColapsados =
    idsExpandibles.length > 0 &&
    idsExpandibles.every((id) => colapsados[id] === true);

  const toggleNodo = (id: string) => {
    setColapsados((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleTodos = () => {
    if (todosColapsados) {
      setColapsados({});
    } else {
      const next: Record<string, boolean> = {};
      for (const id of idsExpandibles) {
        next[id] = true;
      }
      setColapsados(next);
    }
  };

  const handleCambiarAgrupacion = (next: AgrupacionEstructura) => {
    setAgrupacion(next);
    setColapsados({});
  };

  const renderIconoRaiz = () => {
    if (agrupacion === "unidad") {
      return <FolderOpen className="h-4 w-4 shrink-0 text-brand-primary" />;
    }
    if (agrupacion === "nap") {
      return <Layers className="h-4 w-4 shrink-0 text-brand-primary" />;
    }
    return <Tag className="h-4 w-4 shrink-0 text-brand-primary" />;
  };

  return (
    <CrudModal
      open={open}
      onClose={onClose}
      title="Estructura de contenidos"
      maxWidth="4xl"
    >
      <div className="space-y-4">
        {/* Controles: agrupación, alcance y expandir/colapsar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Agrupación de la estructura"
            className="inline-flex flex-wrap rounded-lg border border-[#E2E8F0] bg-brand-bg p-0.5 gap-0.5"
          >
            {AGRUPACIONES.map((op) => {
              const active = agrupacion === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCambiarAgrupacion(op.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-white text-brand-primary shadow-xs"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {op.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Alcance temporal"
              className="inline-flex rounded-lg border border-[#E2E8F0] bg-brand-bg p-0.5 gap-0.5"
            >
              {ALCANCES.map((op) => {
                const active = alcance === op.id;
                return (
                  <button
                    key={String(op.id)}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAlcance(op.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "bg-white text-[#0F172A] shadow-xs"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    {op.label}
                  </button>
                );
              })}
            </div>

            {idsExpandibles.length > 0 && (
              <button
                type="button"
                onClick={handleToggleTodos}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary transition-colors"
              >
                {todosColapsados ? (
                  <>
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                    Expandir todo
                  </>
                ) : (
                  <>
                    <ChevronsDownUp className="h-3.5 w-3.5" />
                    Colapsar todo
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Barra de resumen de cobertura */}
        <div
          data-testid="estructura-resumen"
          className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E2E8F0] bg-brand-bg/70 px-3.5 py-2.5 text-xs text-[#475569]"
        >
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
            <FolderTree className="h-3.5 w-3.5 text-brand-primary" />
            {estructura.resumen.totalContenidos}{" "}
            {estructura.resumen.totalContenidos === 1 ? "contenido" : "contenidos"}
          </span>
          <span className="text-slate-300">•</span>
          <span className="tabular-nums">
            <strong className="text-[#0F172A]">
              {estructura.resumen.unidadesConContenido}/{estructura.resumen.totalUnidades}
            </strong>{" "}
            unidades con contenido
          </span>
          <span className="text-slate-300">•</span>
          <span className="tabular-nums">
            <strong className="text-[#0F172A]">
              {estructura.resumen.napsConContenido}/{estructura.resumen.totalNaps}
            </strong>{" "}
            NAP cubiertos
          </span>
          <span className="text-slate-300">•</span>
          <span className="tabular-nums">
            <strong className="text-[#0F172A]">
              {estructura.resumen.tiposConContenido}/{estructura.resumen.totalTipos}
            </strong>{" "}
            tipos usados
          </span>
        </div>

        {/* Árbol jerárquico */}
        {estructura.grupos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-slate-50/70 p-6 text-center text-sm text-[#475569]">
            Todavía no hay{" "}
            {agrupacion === "unidad"
              ? "unidades"
              : agrupacion === "nap"
                ? "NAP"
                : "tipos de actividad"}{" "}
            configurados en este curso.
          </div>
        ) : (
          <div
            data-testid="estructura-arbol"
            className="space-y-2.5"
          >
            {estructura.grupos.map((grupo) => {
              const grupoColapsado = colapsados[grupo.id] === true;

              if (grupo.vacio) {
                return (
                  <div
                    key={grupo.id}
                    data-testid={`nodo-vacio-${grupo.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#E2E8F0] bg-slate-50/70 px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-slate-300">
                        •
                      </span>
                      <span className="font-medium text-[#475569] break-words">
                        {grupo.titulo}
                      </span>
                      {grupo.subtitulo && (
                        <span className="text-xs text-slate-400 truncate max-w-[320px]">
                          — {grupo.subtitulo}
                        </span>
                      )}
                    </div>
                    <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-medium text-[#475569] tabular-nums shrink-0">
                      0 contenidos
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={grupo.id}
                  data-testid={`nodo-grupo-${grupo.id}`}
                  className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={!grupoColapsado}
                    onClick={() => toggleNodo(grupo.id)}
                    className="w-full flex flex-wrap items-center justify-between gap-2 bg-brand-bg/60 px-3.5 py-2.5 text-left hover:bg-brand-bg transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {grupoColapsado ? (
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#475569]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-[#475569]" />
                      )}
                      {renderIconoRaiz()}
                      <span className="text-sm font-semibold text-[#0F172A] break-words">
                        {grupo.titulo}
                      </span>
                      {grupo.subtitulo && (
                        <span className="text-xs text-[#475569] break-words">
                          — {grupo.subtitulo}
                        </span>
                      )}
                    </div>
                    <span className="rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary tabular-nums shrink-0">
                      {grupo.totalContenidos}{" "}
                      {grupo.totalContenidos === 1 ? "contenido" : "contenidos"}
                    </span>
                  </button>

                  {!grupoColapsado && (
                    <div className="px-3.5 py-2.5 space-y-2">
                      {grupo.subgrupos.map((sub) => {
                        const subKey = `${grupo.id}::${sub.id}`;
                        const subColapsado = colapsados[subKey] === true;
                        return (
                          <div
                            key={subKey}
                            className="border-l-2 border-[#E2E8F0] pl-3 space-y-1.5"
                          >
                            <button
                              type="button"
                              aria-expanded={!subColapsado}
                              onClick={() => toggleNodo(subKey)}
                              className="w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-1 text-left hover:bg-slate-50 transition-colors"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                {subColapsado ? (
                                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                )}
                                <span
                                  className={`text-xs font-semibold text-[#0F172A] ${
                                    agrupacion === "unidad" ? "font-mono" : ""
                                  }`}
                                >
                                  {sub.titulo}
                                </span>
                                {sub.subtitulo && (
                                  <span className="text-xs text-[#475569] break-words">
                                    — {sub.subtitulo}
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] font-medium text-[#475569] tabular-nums shrink-0">
                                ({sub.totalContenidos})
                              </span>
                            </button>

                            {!subColapsado && (
                              <ul className="ml-2 border-l border-slate-200 pl-3 space-y-1.5">
                                {sub.hojas.map((hoja) => (
                                  <li
                                    key={hoja.id}
                                    className="flex flex-col gap-1.5 rounded-lg border border-[#E2E8F0]/80 bg-slate-50/50 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                                  >
                                    <span className="text-xs font-medium text-[#0F172A] break-words min-w-0">
                                      {hoja.nombre}
                                    </span>
                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] shrink-0">
                                      {agrupacion !== "tipo" ? (
                                        <span className="rounded bg-white border border-[#E2E8F0] px-2 py-0.5 font-medium text-[#475569]">
                                          {hoja.tipoActividadNombre}
                                        </span>
                                      ) : (
                                        <span
                                          className="rounded bg-white border border-[#E2E8F0] px-2 py-0.5 font-mono text-[#0F172A]"
                                          title={hoja.napDescripcion}
                                        >
                                          {hoja.napCodigo}
                                        </span>
                                      )}
                                      <span className="rounded bg-white border border-[#E2E8F0] px-1.5 py-0.5 tabular-nums text-[#475569]">
                                        {formatFechaCorta(hoja.fechaIso)}
                                      </span>
                                      {hoja.cuatrimestre && (
                                        <span className="rounded bg-brand-primary-soft px-1.5 py-0.5 font-semibold text-brand-primary tabular-nums">
                                          {hoja.cuatrimestre}.º C
                                        </span>
                                      )}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end border-t border-[#E2E8F0] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>
      </div>
    </CrudModal>
  );
}
