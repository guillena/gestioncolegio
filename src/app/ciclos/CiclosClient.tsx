"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CalendarRange, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  actualizarCicloLectivoAction,
  crearCicloLectivoAction,
  eliminarCicloLectivoAction,
} from "@/app/actions";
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
  const [anio, setAnio] = useState("2027");
  const [c1Inicio, setC1Inicio] = useState("2027-03-01");
  const [c1Fin, setC1Fin] = useState("2027-07-01");
  const [c2Inicio, setC2Inicio] = useState("2027-08-01");
  const [c2Fin, setC2Fin] = useState("2027-12-01");
  const [error, setError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAnio, setEditAnio] = useState("");
  const [editC1Inicio, setEditC1Inicio] = useState("");
  const [editC1Fin, setEditC1Fin] = useState("");
  const [editC2Inicio, setEditC2Inicio] = useState("");
  const [editC2Fin, setEditC2Fin] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await crearCicloLectivoAction({
        anio: Number(anio),
        c1Inicio,
        c1Fin,
        c2Inicio,
        c2Fin,
      });
      if (!res.ok) {
        setError(res.error ?? "No se pudo crear el ciclo lectivo.");
        return;
      }
      router.refresh();
    });
  };

  const startEdit = (ciclo: CicloItem) => {
    setEditingId(ciclo.id);
    setEditAnio(String(ciclo.anio));
    setEditC1Inicio(ciclo.c1InicioIso);
    setEditC1Fin(ciclo.c1FinIso);
    setEditC2Inicio(ciclo.c2InicioIso);
    setEditC2Fin(ciclo.c2FinIso);
    setEditError(null);
    setConfirmDeleteId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditError(null);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);
    startTransition(async () => {
      const res = await actualizarCicloLectivoAction(id, {
        anio: Number(editAnio),
        c1Inicio: editC1Inicio,
        c1Fin: editC1Fin,
        c2Inicio: editC2Inicio,
        c2Fin: editC2Fin,
      });
      if (!res.ok) {
        setEditError(res.error ?? "No se pudo actualizar el ciclo lectivo.");
        return;
      }
      setEditingId(null);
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
      <div>
        <h1 className="text-2xl font-semibold text-[#0F172A]">Ciclos Lectivos</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Definí o editá las fechas de inicio y fin del 1.º y 2.º cuatrimestre. Se aplican automáticamente a ausencias y contenidos de todos los colegios de ese ciclo.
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
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {ciclos.map((ciclo) => {
          const isEditing = editingId === ciclo.id;
          const isConfirmingDelete = confirmDeleteId === ciclo.id;
          return (
            <div
              key={ciclo.id}
              data-testid={`ciclo-card-${ciclo.anio}`}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3"
            >
              {isEditing ? (
                <form
                  onSubmit={(e) => handleSaveEdit(ciclo.id, e)}
                  className="space-y-3"
                >
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    Editar Ciclo Lectivo
                  </h3>
                  {editError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-1.5 text-xs text-[#92400E]"
                    >
                      {editError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Año *
                      </label>
                      <input
                        aria-label="Editar año del ciclo lectivo"
                        type="number"
                        required
                        min={2000}
                        max={2100}
                        value={editAnio}
                        onChange={(e) => setEditAnio(e.target.value)}
                        className="mt-1 w-32 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        C1 — Inicio *
                      </label>
                      <input
                        aria-label="Editar C1 Inicio"
                        type="date"
                        required
                        value={editC1Inicio}
                        onChange={(e) => setEditC1Inicio(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        C1 — Fin *
                      </label>
                      <input
                        aria-label="Editar C1 Fin"
                        type="date"
                        required
                        value={editC1Fin}
                        onChange={(e) => setEditC1Fin(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        C2 — Inicio *
                      </label>
                      <input
                        aria-label="Editar C2 Inicio"
                        type="date"
                        required
                        value={editC2Inicio}
                        onChange={(e) => setEditC2Inicio(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        C2 — Fin *
                      </label>
                      <input
                        aria-label="Editar C2 Fin"
                        type="date"
                        required
                        value={editC2Fin}
                        onChange={(e) => setEditC2Fin(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={isPending}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Guardar cambios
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CalendarRange className="h-5 w-5 text-brand-primary" />
                      <h3 className="text-lg font-semibold text-[#0F172A] tabular-nums">
                        Ciclo Lectivo {ciclo.anio}
                      </h3>
                    </div>
                    <span className="text-xs text-[#475569] tabular-nums">
                      {ciclo._count.cursos} cursos
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                    <div className="rounded-lg bg-brand-bg border border-[#E2E8F0] p-3">
                      <p className="font-semibold text-[#0F172A]">1.º Cuatrimestre (C1)</p>
                      <p className="mt-1 text-[#475569] tabular-nums">
                        {formatFechaArgentina(ciclo.c1InicioIso)} →{" "}
                        {formatFechaArgentina(ciclo.c1FinIso)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-brand-bg border border-[#E2E8F0] p-3">
                      <p className="font-semibold text-[#0F172A]">2.º Cuatrimestre (C2)</p>
                      <p className="mt-1 text-[#475569] tabular-nums">
                        {formatFechaArgentina(ciclo.c2InicioIso)} →{" "}
                        {formatFechaArgentina(ciclo.c2FinIso)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                    {isConfirmingDelete ? (
                      <>
                        <span className="text-xs text-[#92400E] font-medium">
                          ¿Eliminar ciclo?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(ciclo.id)}
                          disabled={isPending}
                          aria-label={`Confirmar eliminar Ciclo Lectivo ${ciclo.anio}`}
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
                          onClick={() => startEdit(ciclo)}
                          aria-label={`Editar Ciclo Lectivo ${ciclo.anio}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setListError(null);
                            setConfirmDeleteId(ciclo.id);
                          }}
                          aria-label={`Eliminar Ciclo Lectivo ${ciclo.anio}`}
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
        <h2 className="text-base font-semibold text-[#0F172A]">Nuevo ciclo lectivo</h2>
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-2 text-sm text-[#92400E]"
          >
            {error}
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
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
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
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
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
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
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
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {isPending ? "Guardando..." : "Crear ciclo lectivo"}
        </button>
      </form>
    </div>
  );
}
