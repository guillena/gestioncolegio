"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  actualizarDocenteAction,
  crearDocenteAction,
  eliminarDocenteAction,
} from "@/app/actions";
import { CrudModal } from "@/components/CrudModal";

interface DocenteItem {
  id: string;
  apellido: string;
  nombre: string;
  email: string | null;
  legajo: string | null;
  cursos: {
    id: string;
    anioEscolar: string;
    division: string;
    materia: string;
    institucion: { nombre: string };
    cicloLectivo: { anio: number };
  }[];
}

export function DocentesClient({ docentes }: { docentes: DocenteItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [apellido, setApellido] = useState("");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [legajo, setLegajo] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [listError, setListError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingId(null);
    setApellido("");
    setNombre("");
    setEmail("");
    setLegajo("");
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const openEditModal = (doc: DocenteItem) => {
    setModalMode("edit");
    setEditingId(doc.id);
    setApellido(doc.apellido);
    setNombre(doc.nombre);
    setEmail(doc.email ?? "");
    setLegajo(doc.legajo ?? "");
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
        const res = await actualizarDocenteAction(editingId, {
          apellido,
          nombre,
          email,
          legajo,
        });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo actualizar el docente.");
          return;
        }
      } else {
        const res = await crearDocenteAction({ apellido, nombre, email, legajo });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo crear el docente.");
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
      const res = await eliminarDocenteAction(id);
      if (!res.ok) {
        setListError(res.error ?? "No se pudo eliminar el docente.");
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
          <h1 className="text-2xl font-semibold text-[#0F172A]">Docentes</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Administrá docentes responsables para asignarlos a cursos en cada colegio.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" />
          Nuevo docente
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

      {docentes.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center space-y-3">
          <p className="text-sm text-[#475569]">Todavía no tenés docentes cargados.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nuevo docente
          </button>
        </div>
      ) : (
        <div
          data-testid="items-list"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {docentes.map((doc) => {
            const isConfirmingDelete = confirmDeleteId === doc.id;
            return (
              <div
                key={doc.id}
                data-testid={`docente-card-${doc.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5"
              >
                <h3 className="min-w-0 truncate text-sm font-semibold text-[#0F172A]">
                  {doc.apellido}, {doc.nombre}
                </h3>

                <div className="flex shrink-0 items-center gap-1">
                  {isConfirmingDelete ? (
                    <>
                      <span className="mr-1 text-xs font-medium text-[#92400E]">
                        ¿Eliminar?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        disabled={isPending}
                        aria-label={`Confirmar eliminar docente ${doc.apellido}, ${doc.nombre}`}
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
                        onClick={() => openEditModal(doc)}
                        aria-label={`Editar docente ${doc.apellido}, ${doc.nombre}`}
                        title="Editar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-brand-primary-soft hover:text-brand-primary transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setListError(null);
                          setConfirmDeleteId(doc.id);
                        }}
                        aria-label={`Eliminar docente ${doc.apellido}, ${doc.nombre}`}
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
        title={modalMode === "edit" ? "Editar docente" : "Nuevo docente"}
        onClose={closeModal}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="docente-apellido" className="block text-sm font-medium text-[#0F172A]">
                Apellido *
              </label>
              <input
                id="docente-apellido"
                required
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                placeholder="Ej. Martínez"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="docente-nombre" className="block text-sm font-medium text-[#0F172A]">
                Nombre *
              </label>
              <input
                id="docente-nombre"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Laura"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="docente-email" className="block text-sm font-medium text-[#0F172A]">
                Correo electrónico
              </label>
              <input
                id="docente-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@colegio.edu.ar"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="docente-legajo" className="block text-sm font-medium text-[#0F172A]">
                Legajo
              </label>
              <input
                id="docente-legajo"
                value={legajo}
                onChange={(e) => setLegajo(e.target.value)}
                placeholder="Ej. DOC-205"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>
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
                  : "Agregar docente"}
            </button>
          </div>
        </form>
      </CrudModal>
    </div>
  );
}
