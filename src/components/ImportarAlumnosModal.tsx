"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Info,
  Upload,
} from "lucide-react";
import { CrudModal } from "@/components/CrudModal";
import type {
  FilaImportacionAlumno,
  PreviewImportacionResult,
} from "@/lib/services/student-import";

interface ImportarAlumnosModalProps {
  cursoId: string;
  open: boolean;
  onClose: () => void;
}

export function ImportarAlumnosModal({
  cursoId,
  open,
  onClose,
}: ImportarAlumnosModalProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState("");
  const [filas, setFilas] = useState<FilaImportacionAlumno[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [importadosCount, setImportadosCount] = useState<number | null>(null);

  const resetState = () => {
    setFile(null);
    setLoadingPreview(false);
    setSubmitting(false);
    setSheetNames([]);
    setSelectedSheet("");
    setFilas([]);
    setError(null);
    setImportadosCount(null);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const runPreview = async (targetFile: File, sheetName?: string) => {
    setLoadingPreview(true);
    setError(null);
    setImportadosCount(null);
    try {
      const fd = new FormData();
      fd.append("file", targetFile);
      if (sheetName) fd.append("sheetName", sheetName);

      const res = await fetch(`/api/cursos/${cursoId}/alumnos/importar/preview`, {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as PreviewImportacionResult & {
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "No se pudo analizar el archivo Excel.");
        setFilas([]);
        return;
      }

      setSheetNames(data.sheetNames ?? []);
      setSelectedSheet(data.selectedSheet ?? "");
      if (!data.ok) {
        setError(data.error ?? "No se pudo leer la hoja seleccionada.");
        setFilas([]);
        return;
      }
      setFilas(data.filas ?? []);
    } catch {
      setError("No se pudo conectar con el servidor para leer el archivo.");
      setFilas([]);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null;
    if (!picked) return;
    setFile(picked);
    void runPreview(picked);
  };

  const handleSheetChange = (nextSheet: string) => {
    setSelectedSheet(nextSheet);
    if (file) {
      void runPreview(file, nextSheet);
    }
  };

  const updateFila = (
    idx: number,
    patch: Partial<Pick<FilaImportacionAlumno, "apellido" | "nombre" | "documento" | "incluir">>
  ) => {
    setFilas((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        const ap = next.apellido.trim();
        const nom = next.nombre.trim();
        let nextError: string | null = null;
        if (!ap && !nom) nextError = "Falta apellido y nombre";
        else if (!ap) nextError = "Falta apellido";
        else if (!nom) nextError = "Falta nombre";
        return {
          ...next,
          error: nextError,
        };
      })
    );
  };

  const seleccionadas = filas.filter((f) => f.incluir);
  const seleccionadasConError = seleccionadas.filter((f) => f.error !== null);
  const duplicadosCount = filas.filter((f) => f.duplicado).length;

  const handleConfirm = async () => {
    if (seleccionadas.length === 0 || seleccionadasConError.length > 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/cursos/${cursoId}/alumnos/importar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alumnos: seleccionadas.map((f) => ({
            apellido: f.apellido.trim(),
            nombre: f.nombre.trim(),
            documento: f.documento.trim() || undefined,
          })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        importados?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "No se pudieron importar los alumnos.");
        return;
      }
      setImportadosCount(data.importados ?? seleccionadas.length);
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor para guardar los alumnos.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CrudModal
      open={open}
      title="Importar alumnos desde Excel"
      onClose={handleClose}
      maxWidth="2xl"
    >
      {importadosCount !== null ? (
        <div data-testid="import-success" className="space-y-4 py-2">
          <div className="flex items-start gap-3 rounded-xl border border-brand-support/40 bg-brand-support-soft p-4 text-brand-support-text">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                Se importaron {importadosCount}{" "}
                {importadosCount === 1 ? "alumno" : "alumnos"} correctamente.
              </p>
              <p className="mt-1 text-xs">
                Ya están disponibles en las grillas de Asistencias, Calificaciones e Informe Final
                de este curso.
              </p>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover"
            >
              Cerrar
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Aviso de un solo curso */}
          <div className="flex items-start gap-2.5 rounded-xl border border-brand-primary/25 bg-brand-primary-soft/60 px-3.5 py-3 text-xs text-[#0F172A]">
            <Info className="h-4 w-4 shrink-0 text-brand-primary mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium">
                La hoja seleccionada debe contener los alumnos de un solo curso.
              </p>
              <p className="text-[#475569]">
                Columnas admitidas: <strong>Apellido</strong>, <strong>Nombre</strong> y{" "}
                <strong>DNI</strong> (opcional), o una columna única{" "}
                <strong>Estudiante / Alumno</strong> con formato <em>&quot;APELLIDO, Nombre&quot;</em>.
                Si el archivo tiene varias solapas, podrás elegir cuál importar.
              </p>
            </div>
          </div>

          {/* Selector de archivo + descarga de plantilla */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-[#E2E8F0] bg-brand-bg/50 p-3.5">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-primary px-3.5 py-2 text-xs font-medium text-white hover:bg-brand-primary-hover transition-colors w-fit">
              <Upload className="h-4 w-4" />
              <span>{file ? "Cambiar archivo .xlsx" : "Seleccionar archivo .xlsx"}</span>
              <input
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                aria-label="Seleccionar archivo Excel"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <a
              href="/api/plantillas/alumnos"
              download
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary hover:underline"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Descargar plantilla (.xlsx)</span>
            </a>
          </div>

          {file && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                <FileSpreadsheet className="h-4 w-4 text-brand-primary" />
                {file.name}
              </span>

              {sheetNames.length > 1 && (
                <div className="flex items-center gap-2">
                  <label htmlFor="import-sheet-select" className="font-medium text-[#0F172A]">
                    Hoja del Excel:
                  </label>
                  <select
                    id="import-sheet-select"
                    aria-label="Hoja del Excel"
                    value={selectedSheet}
                    onChange={(e) => handleSheetChange(e.target.value)}
                    disabled={loadingPreview}
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] focus:border-brand-primary focus:outline-none"
                  >
                    {sheetNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {loadingPreview && (
            <p className="text-xs text-[#475569]">Analizando archivo Excel...</p>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-3.5 py-2.5 text-sm text-brand-alert-text"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Vista previa editable */}
          {filas.length > 0 && (
            <div data-testid="import-preview" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                <span>
                  <strong className="text-[#0F172A]">{seleccionadas.length}</strong> seleccionados
                  de {filas.length} filas
                  {duplicadosCount > 0 ? ` · ${duplicadosCount} ya existentes` : ""}
                </span>
                <span>Podés editar cualquier dato antes de confirmar.</span>
              </div>

              <div className="max-h-72 overflow-y-auto rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
                {filas.map((row, idx) => (
                  <div
                    key={`${row.filaExcel}-${idx}`}
                    data-testid={`import-row-${idx}`}
                    className={`grid grid-cols-1 gap-2 p-2.5 sm:grid-cols-12 sm:items-center ${
                      !row.incluir ? "bg-slate-50/80" : "bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between sm:col-span-1 sm:justify-center">
                      <input
                        type="checkbox"
                        aria-label={`Incluir fila ${idx + 1}`}
                        checked={row.incluir}
                        onChange={(e) => updateFila(idx, { incluir: e.target.checked })}
                        className="h-4 w-4 accent-brand-primary"
                      />
                      <span className="text-[11px] font-medium sm:hidden">
                        {row.error ? (
                          <span className="text-brand-alert-text">{row.error}</span>
                        ) : row.duplicado ? (
                          <span className="text-[#92400E]">
                            {row.duplicadoArchivado ? "Ya existe (archivado)" : "Ya existe"}
                          </span>
                        ) : (
                          <span className="text-brand-support-text">Listo</span>
                        )}
                      </span>
                    </div>

                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        aria-label={`Apellido fila ${idx + 1}`}
                        value={row.apellido}
                        onChange={(e) => updateFila(idx, { apellido: e.target.value })}
                        placeholder="Apellido *"
                        className="w-full rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-xs focus:border-brand-primary focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        aria-label={`Nombre fila ${idx + 1}`}
                        value={row.nombre}
                        onChange={(e) => updateFila(idx, { nombre: e.target.value })}
                        placeholder="Nombre *"
                        className="w-full rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-xs focus:border-brand-primary focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        aria-label={`DNI fila ${idx + 1}`}
                        value={row.documento}
                        onChange={(e) => updateFila(idx, { documento: e.target.value })}
                        placeholder="DNI (opcional)"
                        className="w-full rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-xs tabular-nums focus:border-brand-primary focus:outline-none"
                      />
                    </div>

                    <div className="hidden sm:block sm:col-span-2 text-right text-[11px] font-medium">
                      {row.error ? (
                        <span className="rounded-full bg-brand-alert-soft px-2 py-0.5 text-brand-alert-text">
                          {row.error}
                        </span>
                      ) : row.duplicado ? (
                        <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[#92400E]">
                          {row.duplicadoArchivado ? "Ya existe (archivado)" : "Ya existe"}
                        </span>
                      ) : (
                        <span className="rounded-full bg-brand-support-soft px-2 py-0.5 text-brand-support-text">
                          Listo
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer acciones */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E2E8F0] pt-3">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
            >
              Cancelar
            </button>
            {filas.length > 0 && (
              <button
                type="button"
                onClick={handleConfirm}
                disabled={
                  submitting ||
                  seleccionadas.length === 0 ||
                  seleccionadasConError.length > 0
                }
                className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-50"
              >
                {submitting
                  ? "Importando..."
                  : `Confirmar importación (${seleccionadas.length})`}
              </button>
            )}
          </div>
        </div>
      )}
    </CrudModal>
  );
}
