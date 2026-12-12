"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  FileSpreadsheet,
  Info,
  Pencil,
  Trash2,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import {
  actualizarAlumnoAction,
  archivarAlumnoAction,
  crearAlumnoAction,
  eliminarAlumnoArchivadoAction,
  eliminarTodosAlumnosArchivadosAction,
  recuperarAlumnoAction,
} from "@/app/actions";
import { CrudModal } from "@/components/CrudModal";
import { ImportarAlumnosModal } from "@/components/ImportarAlumnosModal";
import { TooltipIconButton } from "@/components/TooltipIconButton";
import type { AlumnoCursoItem } from "@/lib/services/students";

export function AlumnosCursoClient({
  cursoId,
  activos,
  archivados,
}: {
  cursoId: string;
  activos: AlumnoCursoItem[];
  archivados: AlumnoCursoItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mostrarArchivados, setMostrarArchivados] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal de alta / edición de alumno
  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingAlumno, setEditingAlumno] = useState<AlumnoCursoItem | null>(null);
  const [apellido, setApellido] = useState("");
  const [nombre, setNombre] = useState("");
  const [documento, setDocumento] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Confirmación de eliminación definitiva (individual y masiva)
  const [deleteTarget, setDeleteTarget] = useState<AlumnoCursoItem | null>(null);
  const [confirmDeleteAllOpen, setConfirmDeleteAllOpen] = useState(false);

  const openCreateModal = () => {
    setFormMode("create");
    setEditingAlumno(null);
    setApellido("");
    setNombre("");
    setDocumento("");
    setFormError(null);
  };

  const openEditModal = (al: AlumnoCursoItem) => {
    setFormMode("edit");
    setEditingAlumno(al);
    setApellido(al.apellido);
    setNombre(al.nombre);
    setDocumento(al.documento ?? "");
    setFormError(null);
  };

  const closeFormModal = () => {
    setFormMode(null);
    setEditingAlumno(null);
    setFormError(null);
  };

  const handleSaveAlumno = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    startTransition(async () => {
      if (formMode === "edit" && editingAlumno) {
        const res = await actualizarAlumnoAction(editingAlumno.id, cursoId, {
          apellido,
          nombre,
          documento,
        });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo actualizar el alumno.");
          return;
        }
      } else {
        const res = await crearAlumnoAction({
          cursoId,
          apellido,
          nombre,
          documento,
        });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo agregar el alumno.");
          return;
        }
      }
      closeFormModal();
      router.refresh();
    });
  };

  const handleArchivar = (al: AlumnoCursoItem) => {
    setError(null);
    startTransition(async () => {
      const res = await archivarAlumnoAction(al.id, cursoId);
      if (!res.ok) {
        setError(res.error ?? "No se pudo archivar el alumno.");
        return;
      }
      router.refresh();
    });
  };

  const handleRecuperar = (al: AlumnoCursoItem) => {
    setError(null);
    startTransition(async () => {
      const res = await recuperarAlumnoAction(al.id, cursoId);
      if (!res.ok) {
        setError(res.error ?? "No se pudo recuperar el alumno.");
        return;
      }
      router.refresh();
    });
  };

  const handleConfirmDeleteIndividual = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setError(null);
    startTransition(async () => {
      const res = await eliminarAlumnoArchivadoAction(targetId, cursoId);
      if (!res.ok) {
        setError(res.error ?? "No se pudo eliminar el alumno archivado.");
        setDeleteTarget(null);
        return;
      }
      setDeleteTarget(null);
      router.refresh();
    });
  };

  const handleConfirmDeleteAll = () => {
    setError(null);
    startTransition(async () => {
      const res = await eliminarTodosAlumnosArchivadosAction(cursoId);
      if (!res.ok) {
        setError(res.error ?? "No se pudieron eliminar los alumnos archivados.");
        setConfirmDeleteAllOpen(false);
        return;
      }
      setConfirmDeleteAllOpen(false);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      {/* Barra superior de acciones */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A] tabular-nums">
            Alumnos activos ({activos.length})
          </h2>
          <p className="text-xs text-[#475569]">
            Administrá la nómina del curso, archivá bajas temporales o recuperalas cuando lo necesites.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TooltipIconButton
            testId="btn-toggle-archivados"
            label={
              mostrarArchivados
                ? `Ocultar archivados (${archivados.length})`
                : `Mostrar archivados (${archivados.length})`
            }
            icon={<Archive className="h-4 w-4" />}
            pressed={mostrarArchivados}
            variant={mostrarArchivados ? "active" : "default"}
            onClick={() => setMostrarArchivados((prev) => !prev)}
          />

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
            variant="solid-primary"
            onClick={openCreateModal}
          />
        </div>
      </div>

      {/* Explicación breve de qué es un alumno archivado */}
      <div
        data-testid="archivados-explicacion"
        className="flex items-start gap-2.5 rounded-xl border border-brand-primary/20 bg-brand-primary-soft/50 px-4 py-3 text-xs text-[#0F172A]"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
        <p>
          <strong>¿Qué es un alumno archivado?</strong> Se oculta de Asistencias, Calificaciones e
          Informe Final sin borrar su historial, y podés recuperarlo en cualquier momento.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-4 py-2.5 text-sm text-brand-alert-text"
        >
          {error}
        </div>
      )}

      {/* Lista desplegable de alumnos archivados (arriba de la lista de activos) */}
      {mostrarArchivados && (
        <section
          data-testid="panel-alumnos-archivados"
          className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2">
              <Archive className="h-4 w-4 text-[#475569]" />
              <h3 className="text-sm font-semibold text-[#0F172A] tabular-nums">
                Alumnos archivados ({archivados.length})
              </h3>
            </div>

            {archivados.length > 0 && (
              <button
                type="button"
                disabled={isPending}
                data-testid="btn-eliminar-archivados"
                onClick={() => setConfirmDeleteAllOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-3 py-1.5 text-xs font-medium text-brand-alert-text hover:bg-red-100 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar archivados</span>
              </button>
            )}
          </div>

          {archivados.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#475569]">
              No hay alumnos archivados en este curso.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {archivados.map((al) => {
                const nombreCompleto = `${al.apellido}, ${al.nombre}`;
                return (
                  <div
                    key={al.id}
                    data-testid="alumno-archivado-row"
                    className="flex flex-col gap-2.5 bg-slate-50/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-[#475569] truncate">
                          {nombreCompleto}
                        </p>
                        <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-medium text-[#92400E]">
                          Archivado
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] tabular-nums">
                        {al.documento ? `DNI ${al.documento}` : "Sin DNI registrado"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleRecuperar(al)}
                        aria-label={`Recuperar alumno ${nombreCompleto}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-brand-primary/30 bg-brand-primary-soft px-2.5 py-1.5 text-xs font-medium text-brand-primary hover:bg-brand-primary hover:text-white transition-colors"
                      >
                        <ArchiveRestore className="h-3.5 w-3.5" />
                        <span>Recuperar</span>
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setDeleteTarget(al)}
                        aria-label={`Eliminar alumno archivado ${nombreCompleto}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-brand-alert/30 bg-white px-2.5 py-1.5 text-xs font-medium text-brand-alert-text hover:bg-brand-alert-soft transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Lista de alumnos activos */}
      {activos.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-sm text-[#475569]">
          No hay alumnos activos en este curso. Usá <strong>Agregar alumno</strong> o{" "}
          <strong>Importar alumnos</strong> para cargar la nómina.
        </div>
      ) : (
        <section
          data-testid="lista-alumnos-activos"
          className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]"
        >
          {activos.map((al) => {
            const nombreCompleto = `${al.apellido}, ${al.nombre}`;
            return (
              <div
                key={al.id}
                data-testid="alumno-activo-row"
                className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0F172A] truncate">
                    {nombreCompleto}
                  </p>
                  <p className="text-xs text-[#475569] tabular-nums">
                    {al.documento ? `DNI ${al.documento}` : "Sin DNI registrado"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/cursos/${cursoId}/alumnos/${al.id}/trayectoria`}
                    data-testid={`btn-trayectoria-${al.id}`}
                    aria-label={`Ver trayectoria de ${nombreCompleto}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-brand-primary/30 bg-brand-primary-soft/50 px-2.5 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary-soft transition-colors"
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span>Trayectoria</span>
                  </Link>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => openEditModal(al)}
                    aria-label={`Editar alumno ${nombreCompleto}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Editar</span>
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleArchivar(al)}
                    aria-label={`Archivar alumno ${nombreCompleto}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-amber-300 hover:bg-[#FEF3C7] hover:text-[#92400E] transition-colors"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    <span>Archivar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Modal Crear / Editar alumno */}
      <CrudModal
        open={formMode !== null}
        title={formMode === "edit" ? "Editar alumno" : "Nuevo alumno"}
        onClose={closeFormModal}
        maxWidth="md"
      >
        <form onSubmit={handleSaveAlumno} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-3 py-2 text-sm text-brand-alert-text"
            >
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="nomina-apellido" className="block text-sm font-medium text-[#0F172A]">
              Apellido *
            </label>
            <input
              id="nomina-apellido"
              required
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              placeholder="Ej. Gómez"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="nomina-nombre" className="block text-sm font-medium text-[#0F172A]">
              Nombre *
            </label>
            <input
              id="nomina-nombre"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Sofía"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="nomina-dni" className="block text-sm font-medium text-[#0F172A]">
              DNI (opcional)
            </label>
            <input
              id="nomina-dni"
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              placeholder="Ej. 52194420"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeFormModal}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
            >
              Guardar alumno
            </button>
          </div>
        </form>
      </CrudModal>

      {/* Modal Confirmación Eliminación Individual */}
      <CrudModal
        open={deleteTarget !== null}
        title="Eliminar alumno definitivamente"
        onClose={() => setDeleteTarget(null)}
        maxWidth="md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-brand-alert/30 bg-brand-alert-soft p-3.5 text-xs text-brand-alert-text">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Vas a eliminar definitivamente a{" "}
                <strong>
                  {deleteTarget.apellido}, {deleteTarget.nombre}
                </strong>{" "}
                junto con todo su historial de asistencias, calificaciones e informe final.{" "}
                <strong>Esta acción no se puede deshacer.</strong>
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isPending}
                data-testid="btn-confirmar-eliminar-individual"
                onClick={handleConfirmDeleteIndividual}
                className="rounded-lg bg-brand-alert px-4 py-2 text-sm font-medium text-white hover:bg-brand-alert-hover disabled:opacity-60"
              >
                Eliminar definitivamente
              </button>
            </div>
          </div>
        )}
      </CrudModal>

      {/* Modal Confirmación Eliminación Masiva */}
      <CrudModal
        open={confirmDeleteAllOpen}
        title="Eliminar todos los archivados"
        onClose={() => setConfirmDeleteAllOpen(false)}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-brand-alert/30 bg-brand-alert-soft p-3.5 text-xs text-brand-alert-text">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Vas a eliminar definitivamente{" "}
              <strong>
                {archivados.length}{" "}
                {archivados.length === 1 ? "alumno archivado" : "alumnos archivados"}
              </strong>{" "}
              de este curso junto con todo su historial. Los alumnos activos no se verán afectados.{" "}
              <strong>Esta acción no se puede deshacer.</strong>
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmDeleteAllOpen(false)}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isPending}
              data-testid="btn-confirmar-eliminar-masivo"
              onClick={handleConfirmDeleteAll}
              className="rounded-lg bg-brand-alert px-4 py-2 text-sm font-medium text-white hover:bg-brand-alert-hover disabled:opacity-60"
            >
              Eliminar todos definitivamente
            </button>
          </div>
        </div>
      </CrudModal>

      <ImportarAlumnosModal
        cursoId={cursoId}
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />
    </div>
  );
}
