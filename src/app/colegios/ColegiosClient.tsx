"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  actualizarInstitucionAction,
  crearInstitucionAction,
  eliminarInstitucionAction,
} from "@/app/actions";
import { CrudModal } from "@/components/CrudModal";

interface InstitucionItem {
  id: string;
  nombre: string;
  _count: { cursos: number };
}

export function ColegiosClient({
  instituciones,
}: {
  instituciones: InstitucionItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [listError, setListError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingId(null);
    setNombre("");
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const openEditModal = (inst: InstitucionItem) => {
    setModalMode("edit");
    setEditingId(inst.id);
    setNombre(inst.nombre);
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingId(null);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    startTransition(async () => {
      if (modalMode === "edit" && editingId) {
        const res = await actualizarInstitucionAction(editingId, { nombre });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo actualizar el colegio.");
          return;
        }
      } else {
        const res = await crearInstitucionAction({ nombre });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo crear el colegio.");
          return;
        }
      }
      closeModal();
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setListError(null);
    startTransition(async () => {
      const res = await eliminarInstitucionAction(id);
      if (!res.ok) {
        setListError(res.error ?? "No se pudo eliminar el colegio.");
        setConfirmDeleteId(null);
        return;
      }
      setConfirmDeleteId(null);
      router.refresh();
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">
            Colegios e Instituciones
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Administrá cada institución donde dictás clases para organizar tus cursos por colegio.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" />
          Nuevo colegio
        </button>
      </div>

      {listError && (
        <div
          role="alert"
          className="rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-4 py-2.5 text-sm text-brand-alert-text"
        >
          {listError}
        </div>
      )}

      {instituciones.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center space-y-3">
          <p className="text-sm text-[#475569]">Todavía no tenés colegios cargados.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nuevo colegio
          </button>
        </div>
      ) : (
        <div
          data-testid="items-list"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {instituciones.map((inst) => {
            const isConfirmingDelete = confirmDeleteId === inst.id;
            return (
              <div
                key={inst.id}
                data-testid={`colegio-card-${inst.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5"
              >
                <h3 className="min-w-0 truncate text-sm font-semibold text-[#0F172A]">
                  {inst.nombre}
                </h3>

                <div className="flex shrink-0 items-center gap-1">
                  {isConfirmingDelete ? (
                    <>
                      <span className="mr-1 text-xs font-medium text-[#92400E]">
                        ¿Eliminar?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(inst.id)}
                        disabled={isPending}
                        aria-label={`Confirmar eliminar colegio ${inst.nombre}`}
                        className="rounded-md bg-brand-alert px-2 py-1 text-xs font-medium text-white hover:bg-brand-alert-hover"
                      >
                        Sí
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md border border-[#E2E8F0] px-2 py-1 text-xs font-medium text-[#475569] hover:bg-slate-50"
                      >
                        No
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(inst)}
                        aria-label={`Editar colegio ${inst.nombre}`}
                        title="Editar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-brand-primary-soft hover:text-brand-primary transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setListError(null);
                          setConfirmDeleteId(inst.id);
                        }}
                        aria-label={`Eliminar colegio ${inst.nombre}`}
                        title="Eliminar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-brand-alert-soft hover:text-brand-alert-text transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CrudModal
        open={modalMode !== null}
        title={modalMode === "edit" ? "Editar colegio" : "Nuevo colegio"}
        onClose={closeModal}
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-3 py-2 text-sm text-brand-alert-text"
            >
              {formError}
            </div>
          )}
          <div>
            <label htmlFor="colegio-nombre" className="block text-sm font-medium text-[#0F172A]">
              Nombre del colegio o institución *
            </label>
            <input
              id="colegio-nombre"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. EES N.º 12"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
            >
              {isPending
                ? "Guardando..."
                : modalMode === "edit"
                  ? "Guardar"
                  : "Agregar colegio"}
            </button>
          </div>
        </form>
      </CrudModal>
    </div>
  );
}
