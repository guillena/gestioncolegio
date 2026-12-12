"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Download, Save } from "lucide-react";
import {
  actualizarCursoInformeMetaAction,
  guardarInformeFinalAlumnoAction,
} from "@/app/actions";
import { StickyScrollTable } from "@/components/StickyScrollTable";
import type { RangoColorCalificacion } from "@/lib/domain/calificaciones";
import {
  formatearCalifFinalInforme,
  formatearNotaInforme,
  obtenerRangoColorIntenC1Input,
  type ValorCalifFinal,
  type ValorIntenC1,
} from "@/lib/domain/informe-final";
import type { InformeFinalCurso } from "@/lib/services/final-report";

interface RowDraft {
  intenC1: string;
  califFinalManual: string;
  diciembre: string;
  febrero: string;
  trayectoria: string;
  califDefManual: string;
  observaciones: string;
}

function formatIntenDraftInit(val: ValorIntenC1): string {
  if (val === null) return "";
  if (val === "CI") return "CI";
  return val.toFixed(2);
}

function intenInputColorClasses(rango: RangoColorCalificacion | "CI"): string {
  if (rango === "CI" || rango === "ROJO") {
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

export function InformeFinalClient({
  informe,
  fechaHoyIso,
}: {
  informe: InformeFinalCurso;
  fechaHoyIso: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { curso, filas } = informe;

  const [preceptor, setPreceptor] = useState(curso.preceptor);
  const [clasesEfectivas, setClasesEfectivas] = useState(
    String(curso.clasesEfectivasManual ?? curso.clasesEfectivasSugeridas)
  );
  const [fechaInforme, setFechaInforme] = useState(fechaHoyIso);
  const [metaSaved, setMetaSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [drafts, setDrafts] = useState<Record<string, RowDraft>>(() => {
    const map: Record<string, RowDraft> = {};
    for (const f of filas) {
      map[f.alumnoId] = {
        intenC1: formatIntenDraftInit(f.intenC1),
        califFinalManual:
          f.califFinalManual !== null ? f.califFinalManual.toFixed(2) : "",
        diciembre: f.diciembre !== null ? String(f.diciembre) : "",
        febrero: f.febrero !== null ? String(f.febrero) : "",
        trayectoria: f.trayectoria,
        califDefManual: f.califDefManual !== null ? String(f.califDefManual) : "",
        observaciones: f.observaciones,
      };
    }
    return map;
  });

  const updateDraft = (alumnoId: string, patch: Partial<RowDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [alumnoId]: { ...prev[alumnoId], ...patch },
    }));
  };

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMetaSaved(false);
    startTransition(async () => {
      const res = await actualizarCursoInformeMetaAction(curso.id, {
        preceptor,
        clasesEfectivas: clasesEfectivas.trim() === "" ? null : Number(clasesEfectivas),
      });
      if (!res.ok) {
        setError(res.error ?? "No se pudieron guardar los datos del encabezado.");
        return;
      }
      setMetaSaved(true);
      router.refresh();
    });
  };

  const handleSaveFila = (alumnoId: string, overrideDraft?: RowDraft) => {
    const d = overrideDraft ?? drafts[alumnoId];
    if (!d) return;
    setError(null);
    const norm = (v: string) => {
      const t = v.trim().replace(",", ".");
      return t === "" ? null : t;
    };
    startTransition(async () => {
      const res = await guardarInformeFinalAlumnoAction(curso.id, {
        alumnoId,
        intenC1: norm(d.intenC1),
        califFinalManual: norm(d.califFinalManual),
        diciembre: norm(d.diciembre),
        febrero: norm(d.febrero),
        trayectoria: d.trayectoria.trim() || null,
        califDefManual: norm(d.califDefManual),
        observaciones: d.observaciones.trim() || null,
      });
      if (!res.ok) {
        setError(
          res.error ??
            "Error al guardar la fila. En INTEN 1° CUATRIM ingresá CI o una nota 1..10 en múltiplos de 0.25."
        );
        return;
      }
      const trimmedInten = d.intenC1.trim();
      if (/^c\.?i\.?$/i.test(trimmedInten)) {
        updateDraft(alumnoId, { intenC1: "CI", califFinalManual: "" });
      } else if (trimmedInten !== "") {
        const num = Number(trimmedInten.replace(",", "."));
        if (Number.isFinite(num)) {
          updateDraft(alumnoId, { intenC1: num.toFixed(2) });
        }
      }
      router.refresh();
    });
  };

  const pdfHref = `/api/cursos/${curso.id}/informe-final/pdf?fecha=${encodeURIComponent(
    fechaInforme
  )}`;

  const redClass = (n: number | null) =>
    n !== null && n < 7 ? "text-brand-alert-text font-semibold" : "text-[#0F172A] font-medium";

  const califFinalClass = (v: ValorCalifFinal) =>
    v === "CI" || (typeof v === "number" && v < 7)
      ? "text-brand-alert-text font-semibold"
      : "text-[#0F172A] font-medium";

  return (
    <div className="space-y-4">
      {/* Encabezado editable del Informe + Descargar PDF */}
      <form
        onSubmit={handleSaveMeta}
        className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Informe Final — {curso.anioEscolar} {curso.division} · {curso.materia}
            </h2>
            <p className="text-xs text-[#475569]">
              Las valoraciones <strong>TEA/TEP</strong>, <strong>CALIF. FINAL</strong>,{" "}
              <strong>CALIF. DEF.</strong>, <strong>INAS 1/2 CUAT</strong> (solo ausentes) y{" "}
              <strong>% ASIST</strong> se calculan automáticamente.
            </p>
          </div>
          <a
            href={pdfHref}
            download
            data-testid="btn-descargar-pdf"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover shrink-0"
          >
            <Download className="h-4 w-4" />
            Descargar PDF
          </a>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-2 text-sm text-[#92400E]"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-end border-t border-[#E2E8F0] pt-4">
          <div>
            <label htmlFor="inf-preceptor" className="block text-xs font-medium text-[#0F172A]">
              Preceptor/a (opcional)
            </label>
            <input
              id="inf-preceptor"
              value={preceptor}
              onChange={(e) => setPreceptor(e.target.value)}
              placeholder="Ej. Edith G."
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="inf-clases" className="block text-xs font-medium text-[#0F172A]">
              Clases efectivas (sugerido: {curso.clasesEfectivasSugeridas})
            </label>
            <input
              id="inf-clases"
              type="number"
              min={1}
              value={clasesEfectivas}
              onChange={(e) => setClasesEfectivas(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="inf-fecha" className="block text-xs font-medium text-[#0F172A]">
              Fecha del informe
            </label>
            <input
              id="inf-fecha"
              type="date"
              value={fechaInforme}
              onChange={(e) => setFechaInforme(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm tabular-nums"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-primary px-3.5 py-1.5 text-sm font-medium text-brand-primary hover:bg-brand-primary-soft disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Guardar encabezado
            </button>
            {metaSaved && (
              <span className="text-xs font-medium text-[#166534]">Guardado</span>
            )}
          </div>
        </div>
      </form>

      {/* Tabla Oficial 16 Columnas (Desktop / Tablet) */}
      {filas.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#475569]">
          Aún no hay alumnos registrados en este curso.
        </div>
      ) : (
        <>
          <StickyScrollTable>
            <table className="w-full min-w-[1600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-brand-bg text-[11px] font-semibold text-[#0F172A]">
                  <th className="px-2.5 py-2.5 border-r border-[#E2E8F0] whitespace-nowrap min-w-[90px]">
                    DNI
                  </th>
                  <th className="sticky left-0 z-10 bg-brand-bg px-3 py-2.5 border-r border-[#E2E8F0] whitespace-nowrap min-w-[200px]">
                    ESTUDIANTES
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[92px]">
                    1° INF. INTERM
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[86px]">
                    1° CUATRIM
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[92px]">
                    2° INF. INTERM
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[86px]">
                    2° CUATRIM
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[110px]">
                    INTEN 1° CUATRIM
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[92px]">
                    CALIF. FINAL
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[88px]">
                    DICIEMBRE
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[86px]">
                    FEBRERO
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[125px]">
                    TRAYECTORIA
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[88px]">
                    CALIF. DEF.
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[84px]">
                    INAS 1 CUAT
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[84px]">
                    INAS 2 CUAT
                  </th>
                  <th className="px-2.5 py-2 text-center border-r border-[#E2E8F0] whitespace-nowrap min-w-[76px]">
                    % ASIST
                  </th>
                  <th className="px-2.5 py-2 whitespace-nowrap min-w-[220px]">
                    OBSERVACIONES
                  </th>
                </tr>
              </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filas.map((f) => {
                    const d = drafts[f.alumnoId] ?? {
                      intenC1: "",
                      califFinalManual: "",
                      diciembre: "",
                      febrero: "",
                      trayectoria: "",
                      califDefManual: "",
                      observaciones: "",
                    };
                    return (
                      <tr
                        key={f.alumnoId}
                        data-testid={`informe-row-${f.alumnoId}`}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="px-2.5 py-2 border-r border-[#E2E8F0] tabular-nums text-[#475569]">
                          {f.documento ?? "—"}
                        </td>
                        <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-[#0F172A] border-r border-[#E2E8F0]">
                          {f.apellido.toUpperCase()}, {f.nombre}
                        </td>
                        <td
                          className={`px-2 py-2 text-center border-r border-[#E2E8F0] ${
                            f.infInterm1 === "TED"
                              ? "text-brand-alert-text font-semibold"
                              : "font-medium"
                          }`}
                        >
                          {f.infInterm1 || "—"}
                        </td>
                        <td
                          className={`px-2 py-2 text-center border-r border-[#E2E8F0] tabular-nums ${redClass(
                            f.cuatrim1
                          )}`}
                        >
                          {f.cuatrim1 !== null ? formatearNotaInforme(f.cuatrim1) : "—"}
                        </td>
                        <td
                          className={`px-2 py-2 text-center border-r border-[#E2E8F0] ${
                            f.infInterm2 === "TED"
                              ? "text-brand-alert-text font-semibold"
                              : "font-medium"
                          }`}
                        >
                          {f.infInterm2 || "—"}
                        </td>
                        <td
                          className={`px-2 py-2 text-center border-r border-[#E2E8F0] tabular-nums ${redClass(
                            f.cuatrim2
                          )}`}
                        >
                          {f.cuatrim2 !== null ? formatearNotaInforme(f.cuatrim2) : "—"}
                        </td>
                        <td className="px-1.5 py-1.5 text-center border-r border-[#E2E8F0]">
                          {(() => {
                            const rangoInten = obtenerRangoColorIntenC1Input(
                              d.intenC1
                            );
                            return (
                              <input
                                type="text"
                                maxLength={5}
                                aria-label={`Inten 1° Cuatrim ${f.apellido} ${f.nombre}`}
                                data-grade-color={rangoInten.toLowerCase()}
                                value={d.intenC1}
                                onChange={(e) =>
                                  updateDraft(f.alumnoId, {
                                    intenC1: e.target.value,
                                  })
                                }
                                onBlur={() => handleSaveFila(f.alumnoId)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") e.currentTarget.blur();
                                }}
                                placeholder="—"
                                title="Ingresá CI (Continúa Intensificando) o nota 1 a 10 (.00, .25, .50, .75)"
                                className={`w-16 rounded border px-1.5 py-1 text-center text-xs tabular-nums uppercase focus:border-brand-primary focus:outline-none ${intenInputColorClasses(
                                  rangoInten
                                )}`}
                              />
                            );
                          })()}
                        </td>
                        <td className="px-1.5 py-1.5 text-center border-r border-[#E2E8F0]">
                          {/^c\.?i\.?$/i.test(d.intenC1.trim()) ||
                          f.califFinal === "CI" ? (
                            <span
                              data-testid={`calif-final-ci-${f.alumnoId}`}
                              title="Continúa Intensificando"
                              className="inline-flex w-16 items-center justify-center rounded border border-brand-alert/40 bg-brand-alert-soft/60 px-1.5 py-1 text-xs font-bold text-brand-alert-text"
                            >
                              CI
                            </span>
                          ) : (
                            <input
                              type="number"
                              step="0.25"
                              min={1}
                              max={10}
                              aria-label={`Calif Final ${f.apellido} ${f.nombre}`}
                              value={d.califFinalManual}
                              onChange={(e) =>
                                updateDraft(f.alumnoId, {
                                  califFinalManual: e.target.value,
                                })
                              }
                              onBlur={() => handleSaveFila(f.alumnoId)}
                              placeholder={
                                formatearCalifFinalInforme(
                                  f.califFinalCalculada
                                ) || "—"
                              }
                              className={`w-16 rounded border border-[#E2E8F0] px-1.5 py-1 text-center text-xs tabular-nums placeholder:opacity-100 ${califFinalClass(
                                f.califFinal
                              )}`}
                            />
                          )}
                        </td>
                        <td className="px-1.5 py-1.5 text-center border-r border-[#E2E8F0]">
                          {f.aprobadoEnCursada ? (
                            <span className="text-slate-400">———</span>
                          ) : (
                            <input
                              type="number"
                              step="0.25"
                              min={1}
                              max={10}
                              aria-label={`Diciembre ${f.apellido} ${f.nombre}`}
                              value={d.diciembre}
                              onChange={(e) =>
                                updateDraft(f.alumnoId, { diciembre: e.target.value })
                              }
                              onBlur={() => handleSaveFila(f.alumnoId)}
                              placeholder="—"
                              className="w-14 rounded border border-[#E2E8F0] px-1.5 py-1 text-center text-xs tabular-nums"
                            />
                          )}
                        </td>
                        <td className="px-1.5 py-1.5 text-center border-r border-[#E2E8F0]">
                          {f.aprobadoEnCursada ? (
                            <span className="text-slate-400">———</span>
                          ) : (
                            <input
                              type="number"
                              step="0.25"
                              min={1}
                              max={10}
                              aria-label={`Febrero ${f.apellido} ${f.nombre}`}
                              value={d.febrero}
                              onChange={(e) =>
                                updateDraft(f.alumnoId, { febrero: e.target.value })
                              }
                              onBlur={() => handleSaveFila(f.alumnoId)}
                              placeholder="—"
                              className="w-14 rounded border border-[#E2E8F0] px-1.5 py-1 text-center text-xs tabular-nums"
                            />
                          )}
                        </td>
                        <td className="px-1.5 py-1.5 text-center border-r border-[#E2E8F0]">
                          <input
                            aria-label={`Trayectoria ${f.apellido} ${f.nombre}`}
                            value={d.trayectoria}
                            onChange={(e) =>
                              updateDraft(f.alumnoId, { trayectoria: e.target.value })
                            }
                            onBlur={() => handleSaveFila(f.alumnoId)}
                            placeholder="—"
                            className="w-20 rounded border border-[#E2E8F0] px-1.5 py-1 text-center text-xs"
                          />
                        </td>
                        <td className="px-1.5 py-1.5 text-center border-r border-[#E2E8F0]">
                          <input
                            type="number"
                            step="0.25"
                            min={1}
                            max={10}
                            aria-label={`Calif Def ${f.apellido} ${f.nombre}`}
                            value={d.califDefManual}
                            onChange={(e) =>
                              updateDraft(f.alumnoId, {
                                califDefManual: e.target.value,
                              })
                            }
                            onBlur={() => handleSaveFila(f.alumnoId)}
                            placeholder={
                              formatearNotaInforme(f.califDefCalculada) || "—"
                            }
                            className={`w-14 rounded border border-[#E2E8F0] px-1.5 py-1 text-center text-xs tabular-nums ${redClass(
                              f.califDef
                            )}`}
                          />
                        </td>
                        <td className="px-2 py-2 text-center border-r border-[#E2E8F0] tabular-nums">
                          {f.inasC1}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-[#E2E8F0] tabular-nums">
                          {f.inasC2}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-[#E2E8F0] tabular-nums">
                          {f.porcentajeAsistencia !== null
                            ? `${f.porcentajeAsistencia}%`
                            : "—"}
                        </td>
                        <td className="px-1.5 py-1.5">
                          <input
                            aria-label={`Observaciones ${f.apellido} ${f.nombre}`}
                            value={d.observaciones}
                            onChange={(e) =>
                              updateDraft(f.alumnoId, {
                                observaciones: e.target.value,
                              })
                            }
                            onBlur={() => handleSaveFila(f.alumnoId)}
                            placeholder="Obs."
                            className="w-full rounded border border-[#E2E8F0] px-2 py-1 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
          </StickyScrollTable>

          {/* Vista Mobile (< 768px) */}
          <div className="space-y-3 md:hidden">
            {filas.map((f) => {
              const d = drafts[f.alumnoId];
              return (
                <div
                  key={f.alumnoId}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[#0F172A] text-sm">
                        {f.apellido.toUpperCase()}, {f.nombre}
                      </h3>
                      <p className="text-xs text-[#475569] tabular-nums">
                        DNI: {f.documento ?? "—"} · Inas: {f.inasC1} / {f.inasC2} · Asist:{" "}
                        {f.porcentajeAsistencia !== null
                          ? `${f.porcentajeAsistencia}%`
                          : "—"}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-bold tabular-nums ${redClass(f.califDef)}`}
                    >
                      Def: {formatearNotaInforme(f.califDef) || "—"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-brand-bg p-2 border border-[#E2E8F0]">
                      <span className="text-[#475569]">1° Cuatrim:</span>{" "}
                      <strong className={redClass(f.cuatrim1)}>
                        {f.cuatrim1 !== null ? formatearNotaInforme(f.cuatrim1) : "—"}
                      </strong>{" "}
                      ({f.infInterm1 || "—"})
                    </div>
                    <div className="rounded-lg bg-brand-bg p-2 border border-[#E2E8F0]">
                      <span className="text-[#475569]">2° Cuatrim:</span>{" "}
                      <strong className={redClass(f.cuatrim2)}>
                        {f.cuatrim2 !== null ? formatearNotaInforme(f.cuatrim2) : "—"}
                      </strong>{" "}
                      ({f.infInterm2 || "—"})
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] text-[#475569]">
                        Inten 1° Cuatrim (CI o 1–10)
                      </label>
                      {(() => {
                        const rangoInten = obtenerRangoColorIntenC1Input(
                          d?.intenC1 ?? ""
                        );
                        return (
                          <input
                            type="text"
                            maxLength={5}
                            aria-label={`Mobile Inten 1° ${f.apellido} ${f.nombre}`}
                            data-grade-color={rangoInten.toLowerCase()}
                            value={d?.intenC1 ?? ""}
                            onChange={(e) =>
                              updateDraft(f.alumnoId, {
                                intenC1: e.target.value,
                              })
                            }
                            onBlur={() => handleSaveFila(f.alumnoId)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") e.currentTarget.blur();
                            }}
                            placeholder="—"
                            className={`mt-0.5 w-full rounded border px-2 py-1 tabular-nums uppercase focus:border-brand-primary focus:outline-none ${intenInputColorClasses(
                              rangoInten
                            )}`}
                          />
                        );
                      })()}
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#475569]">
                        Calif. Final (
                        {formatearCalifFinalInforme(f.califFinal) || "—"})
                      </label>
                      {/^c\.?i\.?$/i.test((d?.intenC1 ?? "").trim()) ||
                      f.califFinal === "CI" ? (
                        <div
                          data-testid={`mobile-calif-final-ci-${f.alumnoId}`}
                          className="mt-0.5 flex w-full items-center justify-center rounded border border-brand-alert/40 bg-brand-alert-soft/60 px-2 py-1 font-bold text-brand-alert-text"
                        >
                          CI
                        </div>
                      ) : (
                        <input
                          type="number"
                          step="0.25"
                          min={1}
                          max={10}
                          aria-label={`Mobile Calif Final ${f.apellido} ${f.nombre}`}
                          value={d?.califFinalManual ?? ""}
                          onChange={(e) =>
                            updateDraft(f.alumnoId, {
                              califFinalManual: e.target.value,
                            })
                          }
                          onBlur={() => handleSaveFila(f.alumnoId)}
                          placeholder={
                            formatearCalifFinalInforme(f.califFinalCalculada) ||
                            "—"
                          }
                          className={`mt-0.5 w-full rounded border border-[#E2E8F0] px-2 py-1 tabular-nums placeholder:opacity-100 ${califFinalClass(
                            f.califFinal
                          )}`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
