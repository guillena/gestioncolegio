"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Pencil, Plus, Trash2, UserCheck, X } from "lucide-react";
import {
  actualizarDocenteAction,
  crearDocenteAction,
  eliminarDocenteAction,
} from "@/app/actions";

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
  const [apellido, setApellido] = useState("");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [legajo, setLegajo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editApellido, setEditApellido] = useState("");
  const [editNombre, setEditNombre] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editLegajo, setEditLegajo] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await crearDocenteAction({ apellido, nombre, email, legajo });
      if (!res.ok) {
        setError(res.error ?? "No se pudo crear el docente.");
        return;
      }
      setApellido("");
      setNombre("");
      setEmail("");
      setLegajo("");
      router.refresh();
    });
  };

  const startEdit = (doc: DocenteItem) => {
    setEditingId(doc.id);
    setEditApellido(doc.apellido);
    setEditNombre(doc.nombre);
    setEditEmail(doc.email ?? "");
    setEditLegajo(doc.legajo ?? "");
    setEditError(null);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);
    startTransition(async () => {
      const res = await actualizarDocenteAction(id, {
        apellido: editApellido,
        nombre: editNombre,
        email: editEmail,
        legajo: editLegajo,
      });
      if (!res.ok) {
        setEditError(res.error ?? "No se pudo actualizar el docente.");
        return;
      }
      setEditingId(null);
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
      <div>
        <h1 className="text-2xl font-semibold text-[#0F172A]">Docentes</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Administrá docentes responsables para asignarlos a cursos en cada colegio.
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
        {docentes.map((doc) => {
          const isEditing = editingId === doc.id;
          const isConfirmingDelete = confirmDeleteId === doc.id;
          return (
            <div
              key={doc.id}
              data-testid={`docente-card-${doc.id}`}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3"
            >
              {isEditing ? (
                <form
                  onSubmit={(e) => handleSaveEdit(doc.id, e)}
                  className="space-y-3"
                >
                  <h3 className="text-sm font-semibold text-[#0F172A]">Editar docente</h3>
                  {editError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-1.5 text-xs text-[#92400E]"
                    >
                      {editError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Apellido *
                      </label>
                      <input
                        aria-label="Editar apellido del docente"
                        required
                        value={editApellido}
                        onChange={(e) => setEditApellido(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Nombre *
                      </label>
                      <input
                        aria-label="Editar nombre del docente"
                        required
                        value={editNombre}
                        onChange={(e) => setEditNombre(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Correo electrónico
                      </label>
                      <input
                        aria-label="Editar correo del docente"
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Legajo
                      </label>
                      <input
                        aria-label="Editar legajo del docente"
                        value={editLegajo}
                        onChange={(e) => setEditLegajo(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                      />
                    </div>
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
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-slate-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary">
                      <UserCheck className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#0F172A]">
                        {doc.apellido}, {doc.nombre}
                      </h3>
                      <p className="truncate text-xs text-[#475569]">
                        {doc.email ?? "Sin correo"} {doc.legajo ? `· ${doc.legajo}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-[#E2E8F0] pt-3">
                    <p className="text-xs font-medium text-[#475569]">
                      Cursos a cargo ({doc.cursos.length})
                    </p>
                    {doc.cursos.length === 0 ? (
                      <p className="mt-1 text-xs text-[#475569]">Sin cursos asignados.</p>
                    ) : (
                      <ul className="mt-1.5 space-y-1 text-xs text-[#0F172A]">
                        {doc.cursos.map((c) => (
                          <li key={c.id} className="tabular-nums">
                            {c.cicloLectivo.anio} · {c.institucion.nombre} · {c.anioEscolar}{" "}
                            {c.division} — {c.materia}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                    {isConfirmingDelete ? (
                      <>
                        <span className="text-xs text-[#92400E] font-medium">
                          ¿Eliminar?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(doc.id)}
                          disabled={isPending}
                          aria-label={`Confirmar eliminar docente ${doc.apellido}, ${doc.nombre}`}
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
                          onClick={() => startEdit(doc)}
                          aria-label={`Editar docente ${doc.apellido}, ${doc.nombre}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(doc.id)}
                          aria-label={`Eliminar docente ${doc.apellido}, ${doc.nombre}`}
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
        <h2 className="text-base font-semibold text-[#0F172A]">Nuevo docente</h2>
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-2 text-sm text-[#92400E]"
          >
            {error}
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
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {isPending ? "Guardando..." : "Agregar docente"}
        </button>
      </form>
    </div>
  );
}
