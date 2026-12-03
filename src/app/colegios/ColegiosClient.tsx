"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Building2, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  actualizarInstitucionAction,
  crearInstitucionAction,
  eliminarInstitucionAction,
} from "@/app/actions";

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
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await crearInstitucionAction({ nombre });
      if (!res.ok) {
        setError(res.error ?? "No se pudo crear el colegio.");
        return;
      }
      setNombre("");
      router.refresh();
    });
  };

  const startEdit = (inst: InstitucionItem) => {
    setEditingId(inst.id);
    setEditNombre(inst.nombre);
    setEditError(null);
    setConfirmDeleteId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditNombre("");
    setEditError(null);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);
    startTransition(async () => {
      const res = await actualizarInstitucionAction(id, { nombre: editNombre });
      if (!res.ok) {
        setEditError(res.error ?? "No se pudo actualizar el colegio.");
        return;
      }
      setEditingId(null);
      setEditNombre("");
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
      <div>
        <h1 className="text-2xl font-semibold text-[#0F172A]">Colegios e Instituciones</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Administrá cada institución donde dictás clases para organizar tus cursos por colegio.
        </p>
      </div>

      {listError && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-4 py-2.5 text-sm text-[#92400E]"
        >
          {listError}
        </div>
      )}

      {/* Listado de ítems ARRIBA */}
      <div
        data-testid="items-list"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {instituciones.map((inst) => {
          const isEditing = editingId === inst.id;
          const isConfirmingDelete = confirmDeleteId === inst.id;
          return (
            <div
              key={inst.id}
              data-testid={`colegio-card-${inst.id}`}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3"
            >
              {isEditing ? (
                <form
                  onSubmit={(e) => handleSaveEdit(inst.id, e)}
                  className="space-y-3"
                >
                  {editError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-1.5 text-xs text-[#92400E]"
                    >
                      {editError}
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor={`edit-colegio-${inst.id}`}
                      className="block text-xs font-medium text-[#0F172A]"
                    >
                      Editar nombre del colegio *
                    </label>
                    <input
                      id={`edit-colegio-${inst.id}`}
                      aria-label="Editar nombre del colegio"
                      required
                      value={editNombre}
                      onChange={(e) => setEditNombre(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={isPending}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Guardar
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-slate-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#0F172A] truncate">
                        {inst.nombre}
                      </h3>
                      <p className="text-xs text-[#475569] tabular-nums">
                        {inst._count.cursos} cursos registrados
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                    {isConfirmingDelete ? (
                      <>
                        <span className="text-xs text-[#92400E] font-medium">
                          ¿Eliminar?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(inst.id)}
                          disabled={isPending}
                          aria-label={`Confirmar eliminar colegio ${inst.nombre}`}
                          className="rounded-lg bg-brand-alert px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-alert-hover"
                        >
                          Sí, eliminar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-slate-50"
                        >
                          No
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(inst)}
                          aria-label={`Editar colegio ${inst.nombre}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setListError(null);
                            setConfirmDeleteId(inst.id);
                          }}
                          aria-label={`Eliminar colegio ${inst.nombre}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-alert/40 hover:bg-brand-alert-soft hover:text-brand-alert-text"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Eliminar
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Card de creación ABAJO */}
      <form
        onSubmit={handleSubmit}
        data-testid="create-card"
        className="max-w-3xl rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4"
      >
        <h2 className="text-base font-semibold text-[#0F172A]">Nuevo colegio</h2>
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-2 text-sm text-[#92400E]"
          >
            {error}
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
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {isPending ? "Guardando..." : "Agregar colegio"}
        </button>
      </form>
    </div>
  );
}
