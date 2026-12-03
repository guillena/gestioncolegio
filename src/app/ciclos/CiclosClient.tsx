"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  actualizarCicloLectivoAction,
  crearCicloLectivoAction,
  eliminarCicloLectivoAction,
} from "@/app/actions";
import { CrudModal } from "@/components/CrudModal";
import { formatFechaArgentina } from "@/lib/domain/ciclo-lectivo";

interface CicloItem {
  id: string;
  anio: number;
  c1InicioIso: string;
  c1FinIso: string;
  c2InicioIso: string;
  c2FinIso: string;
  _count: { cursos: number };
}

export function CiclosClient({ ciclos }: { ciclos: CicloItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [anio, setAnio] = useState("2027");
  const [c1Inicio, setC1Inicio] = useState("2027-03-01");
  const [c1Fin, setC1Fin] = useState("2027-07-01");
  const [c2Inicio, setC2Inicio] = useState("2027-08-01");
  const [c2Fin, setC2Fin] = useState("2027-12-01");
  const [formError, setFormError] = useState<string | null>(null);

  const [listError, setListError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingId(null);
    setAnio("2027");
    setC1Inicio("2027-03-01");
    setC1Fin("2027-07-01");
    setC2Inicio("2027-08-01");
    setC2Fin("2027-12-01");
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const openEditModal = (ciclo: CicloItem) => {
    setModalMode("edit");
    setEditingId(ciclo.id);
    setAnio(String(ciclo.anio));
    setC1Inicio(ciclo.c1InicioIso);
    setC1Fin(ciclo.c1FinIso);
    setC2Inicio(ciclo.c2InicioIso);
    setC2Fin(ciclo.c2FinIso);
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
        const res = await actualizarCicloLectivoAction(editingId, {
          anio: Number(anio),
          c1Inicio,
          c1Fin,
          c2Inicio,
          c2Fin,
        });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo actualizar el ciclo lectivo.");
          return;
        }
      } else {
        const res = await crearCicloLectivoAction({
          anio: Number(anio),
          c1Inicio,
          c1Fin,
          c2Inicio,
          c2Fin,
        });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo crear el ciclo lectivo.");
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
      const res = await eliminarCicloLectivoAction(id);
      if (!res.ok) {
        setListError(res.error ?? "No se pudo eliminar el ciclo lectivo.");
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
          <h1 className="text-2xl font-semibold text-[#0F172A]">Ciclos Lectivos</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Definí las fechas de inicio y fin del 1.º y 2.º cuatrimestre por año lectivo.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" />
          Nuevo ciclo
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

      {ciclos.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center space-y-3">
          <p className="text-sm text-[#475569]">Todavía no tenés ciclos lectivos cargados.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nuevo ciclo
          </button>
        </div>
      ) : (
        <div
          data-testid="items-list"
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          {ciclos.map((ciclo) => {
            const isConfirmingDelete = confirmDeleteId === ciclo.id;
            return (
              <div
                key={ciclo.id}
                data-testid={`ciclo-card-${ciclo.anio}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#0F172A] tabular-nums">
                    Ciclo Lectivo {ciclo.anio}
                  </h3>
                  <p className="mt-1 text-xs text-[#475569] tabular-nums">
                    C1: {formatFechaArgentina(ciclo.c1InicioIso)} →{" "}
                    {formatFechaArgentina(ciclo.c1FinIso)} · C2:{" "}
                    {formatFechaArgentina(ciclo.c2InicioIso)} →{" "}
                    {formatFechaArgentina(ciclo.c2FinIso)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {isConfirmingDelete ? (
                    <>
                      <span className="mr-1 text-xs font-medium text-[#92400E]">
                        ¿Eliminar?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(ciclo.id)}
                        disabled={isPending}
                        aria-label={`Confirmar eliminar Ciclo Lectivo ${ciclo.anio}`}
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
                        onClick={() => openEditModal(ciclo)}
                        aria-label={`Editar Ciclo Lectivo ${ciclo.anio}`}
                        title="Editar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-brand-primary-soft hover:text-brand-primary transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setListError(null);
                          setConfirmDeleteId(ciclo.id);
                        }}
                        aria-label={`Eliminar Ciclo Lectivo ${ciclo.anio}`}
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
        title={modalMode === "edit" ? "Editar ciclo lectivo" : "Nuevo ciclo lectivo"}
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
            <div className="sm:col-span-2">
              <label htmlFor="ciclo-anio" className="block text-sm font-medium text-[#0F172A]">
                Año del ciclo lectivo *
              </label>
              <input
                id="ciclo-anio"
                type="number"
                required
                min={2000}
                max={2100}
                value={anio}
                onChange={(e) => setAnio(e.target.value)}
                className="mt-1 w-40 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c1-inicio" className="block text-sm font-medium text-[#0F172A]">
                1.º Cuatrimestre — Inicio *
              </label>
              <input
                id="c1-inicio"
                type="date"
                required
                value={c1Inicio}
                onChange={(e) => setC1Inicio(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c1-fin" className="block text-sm font-medium text-[#0F172A]">
                1.º Cuatrimestre — Fin *
              </label>
              <input
                id="c1-fin"
                type="date"
                required
                value={c1Fin}
                onChange={(e) => setC1Fin(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c2-inicio" className="block text-sm font-medium text-[#0F172A]">
                2.º Cuatrimestre — Inicio *
              </label>
              <input
                id="c2-inicio"
                type="date"
                required
                value={c2Inicio}
                onChange={(e) => setC2Inicio(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c2-fin" className="block text-sm font-medium text-[#0F172A]">
                2.º Cuatrimestre — Fin *
              </label>
              <input
                id="c2-fin"
                type="date"
                required
                value={c2Fin}
                onChange={(e) => setC2Fin(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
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
                  ? "Guardar cambios"
                  : "Crear ciclo lectivo"}
            </button>
          </div>
        </form>
      </CrudModal>
    </div>
  );
}
