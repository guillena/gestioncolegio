"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  CalendarCheck2,
  Check,
  ClipboardCheck,
  Clock,
  FileText,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  actualizarCursoAction,
  crearCursoAction,
  eliminarCursoAction,
} from "@/app/actions";
import { DIAS_SEMANA, nombreDiaSemana } from "@/lib/domain/ciclo-lectivo";

interface HorarioForm {
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
}

interface CursoItem {
  id: string;
  anioEscolar: string;
  division: string;
  materia: string;
  preceptor: string | null;
  institucion: { id: string; nombre: string };
  cicloLectivo: { id: string; anio: number };
  docente: { id: string; apellido: string; nombre: string } | null;
  horarios: { id: string; diaSemana: number; horaInicio: string; horaFin: string }[];
  _count: { alumnos: number; contenidos: number; ausencias: number };
}

interface OptionItem {
  id: string;
  label: string;
}

const CURSO_ACTION_LINK_CLASS =
  "inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:border-brand-primary hover:text-brand-primary transition-colors";

export function CursosClient({
  cursos,
  instituciones,
  ciclos,
  docentes,
}: {
  cursos: CursoItem[];
  instituciones: OptionItem[];
  ciclos: OptionItem[];
  docentes: OptionItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Create state
  const [institucionId, setInstitucionId] = useState(instituciones[0]?.id ?? "");
  const [cicloLectivoId, setCicloLectivoId] = useState(ciclos[0]?.id ?? "");
  const [anioEscolar, setAnioEscolar] = useState("");
  const [division, setDivision] = useState("");
  const [materia, setMateria] = useState("");
  const [docenteId, setDocenteId] = useState("");
  const [horarios, setHorarios] = useState<HorarioForm[]>([
    { diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" },
  ]);
  const [error, setError] = useState<string | null>(null);

  // Filters & list state
  const [filtroInstitucion, setFiltroInstitucion] = useState("");
  const [filtroCiclo, setFiltroCiclo] = useState("");
  const [listError, setListError] = useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editInstitucionId, setEditInstitucionId] = useState("");
  const [editCicloId, setEditCicloId] = useState("");
  const [editAnioEscolar, setEditAnioEscolar] = useState("");
  const [editDivision, setEditDivision] = useState("");
  const [editMateria, setEditMateria] = useState("");
  const [editDocenteId, setEditDocenteId] = useState("");
  const [editHorarios, setEditHorarios] = useState<HorarioForm[]>([]);
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const cursosFiltrados = useMemo(
    () =>
      cursos.filter(
        (c) =>
          (!filtroInstitucion || c.institucion.id === filtroInstitucion) &&
          (!filtroCiclo || c.cicloLectivo.id === filtroCiclo)
      ),
    [cursos, filtroInstitucion, filtroCiclo]
  );

  const startEdit = (curso: CursoItem) => {
    setEditingId(curso.id);
    setEditInstitucionId(curso.institucion.id);
    setEditCicloId(curso.cicloLectivo.id);
    setEditAnioEscolar(curso.anioEscolar);
    setEditDivision(curso.division);
    setEditMateria(curso.materia);
    setEditDocenteId(curso.docente?.id ?? "");
    setEditHorarios(
      curso.horarios.map((h) => ({
        diaSemana: h.diaSemana,
        horaInicio: h.horaInicio,
        horaFin: h.horaFin,
      }))
    );
    setEditError(null);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);
    startTransition(async () => {
      const res = await actualizarCursoAction(id, {
        institucionId: editInstitucionId,
        cicloLectivoId: editCicloId,
        anioEscolar: editAnioEscolar,
        division: editDivision,
        materia: editMateria,
        docenteId: editDocenteId || undefined,
        horarios: editHorarios,
      });
      if (!res.ok) {
        setEditError(res.error ?? "No se pudo actualizar el curso.");
        return;
      }
      setEditingId(null);
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setListError(null);
    startTransition(async () => {
      const res = await eliminarCursoAction(id);
      if (!res.ok) {
        setListError(res.error ?? "No se pudo eliminar el curso.");
        setConfirmDeleteId(null);
        return;
      }
      setConfirmDeleteId(null);
      router.refresh();
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await crearCursoAction({
        institucionId,
        cicloLectivoId,
        anioEscolar,
        division,
        materia,
        docenteId: docenteId || undefined,
        horarios,
      });
      if (!res.ok) {
        setError(res.error ?? "No se pudo crear el curso.");
        return;
      }
      setAnioEscolar("");
      setDivision("");
      setMateria("");
      router.refresh();
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#0F172A]">Cursos</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Accedé a las ausencias y calificaciones de tus cursos o administrá sus detalles y horarios.
        </p>
      </div>

      {/* Filtros por Colegio y Ciclo */}
      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Filtrar por colegio"
          value={filtroInstitucion}
          onChange={(e) => setFiltroInstitucion(e.target.value)}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
        >
          <option value="">Todos los colegios</option>
          {instituciones.map((i) => (
            <option key={i.id} value={i.id}>
              {i.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por ciclo lectivo"
          value={filtroCiclo}
          onChange={(e) => setFiltroCiclo(e.target.value)}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm tabular-nums"
        >
          <option value="">Todos los ciclos</option>
          {ciclos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {listError && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-4 py-2.5 text-sm text-[#92400E]"
        >
          {listError}
        </div>
      )}

      {/* Listado de Cursos ARRIBA */}
      <div
        data-testid="items-list"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {cursosFiltrados.map((curso) => {
          const isEditing = editingId === curso.id;
          const isConfirmingDelete = confirmDeleteId === curso.id;

          return (
            <article
              key={curso.id}
              data-testid={`curso-card-${curso.id}`}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between gap-4"
            >
              {isEditing ? (
                <form
                  onSubmit={(e) => handleSaveEdit(curso.id, e)}
                  className="space-y-3"
                >
                  <h3 className="text-sm font-semibold text-[#0F172A]">Editar curso</h3>
                  {editError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-1.5 text-xs text-[#92400E]"
                    >
                      {editError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Colegio *
                      </label>
                      <select
                        aria-label="Editar colegio del curso"
                        required
                        value={editInstitucionId}
                        onChange={(e) => setEditInstitucionId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-sm"
                      >
                        {instituciones.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Ciclo lectivo *
                      </label>
                      <select
                        aria-label="Editar ciclo del curso"
                        required
                        value={editCicloId}
                        onChange={(e) => setEditCicloId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-sm tabular-nums"
                      >
                        {ciclos.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Año escolar *
                      </label>
                      <input
                        aria-label="Editar año escolar del curso"
                        required
                        value={editAnioEscolar}
                        onChange={(e) => setEditAnioEscolar(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        División *
                      </label>
                      <input
                        aria-label="Editar división del curso"
                        required
                        value={editDivision}
                        onChange={(e) => setEditDivision(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Materia *
                      </label>
                      <input
                        aria-label="Editar materia del curso"
                        required
                        value={editMateria}
                        onChange={(e) => setEditMateria(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#0F172A]">
                        Docente
                      </label>
                      <select
                        aria-label="Editar docente del curso"
                        value={editDocenteId}
                        onChange={(e) => setEditDocenteId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-sm"
                      >
                        <option value="">Sin asignar</option>
                        {docentes.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Horarios editables */}
                  <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#0F172A]">
                        Horarios de cursada
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditHorarios((prev) => [
                            ...prev,
                            { diaSemana: 4, horaInicio: "15:15", horaFin: "17:15" },
                          ])
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-primary hover:text-brand-primary-hover"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Agregar día
                      </button>
                    </div>
                    {editHorarios.map((h, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center"
                      >
                        <select
                          aria-label={`Editar día de cursada ${idx + 1}`}
                          value={h.diaSemana}
                          onChange={(e) =>
                            setEditHorarios((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, diaSemana: Number(e.target.value) }
                                  : item
                              )
                            )
                          }
                          className="sm:col-span-5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                        >
                          {DIAS_SEMANA.map((d) => (
                            <option key={d.value} value={d.value}>
                              {d.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="time"
                          aria-label={`Editar hora inicio ${idx + 1}`}
                          value={h.horaInicio}
                          onChange={(e) =>
                            setEditHorarios((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, horaInicio: e.target.value } : item
                              )
                            )
                          }
                          className="sm:col-span-3 rounded-lg border border-[#E2E8F0] px-2 py-1.5 text-xs tabular-nums"
                        />
                        <input
                          type="time"
                          aria-label={`Editar hora fin ${idx + 1}`}
                          value={h.horaFin}
                          onChange={(e) =>
                            setEditHorarios((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, horaFin: e.target.value } : item
                              )
                            )
                          }
                          className="sm:col-span-3 rounded-lg border border-[#E2E8F0] px-2 py-1.5 text-xs tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditHorarios((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Quitar horario editado ${idx + 1}`}
                          className="sm:col-span-1 inline-flex justify-center rounded p-1 text-[#475569] hover:bg-brand-alert-soft hover:text-brand-alert-text"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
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
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-brand-primary-soft px-2 py-0.5 text-xs font-semibold text-brand-primary tabular-nums">
                          Ciclo {curso.cicloLectivo.anio}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#475569]">
                          {curso.institucion.nombre}
                        </span>
                      </div>
                      <span className="text-xs text-[#475569] tabular-nums">
                        {curso._count.alumnos} alumnos · {curso._count.contenidos} contenidos
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-[#0F172A]">
                      {curso.anioEscolar} {curso.division} — {curso.materia}
                    </h3>
                    <p className="mt-1 text-xs text-[#475569]">
                      Docente:{" "}
                      <span className="text-[#0F172A]">
                        {curso.docente
                          ? `${curso.docente.apellido}, ${curso.docente.nombre}`
                          : "Sin asignar"}
                      </span>
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#475569] tabular-nums">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {curso.horarios.length > 0
                        ? curso.horarios
                            .map(
                              (h) =>
                                `${nombreDiaSemana(h.diaSemana)} ${h.horaInicio}–${h.horaFin}`
                            )
                            .join(" · ")
                        : "Sin horarios"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                    {/* Ambos botones con exactamente el mismo estilo neutro */}
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/cursos/${curso.id}/ausencias`}
                        className={CURSO_ACTION_LINK_CLASS}
                      >
                        <CalendarCheck2 className="h-4 w-4" />
                        Ausencias
                      </Link>
                      <Link
                        href={`/cursos/${curso.id}/calificaciones`}
                        className={CURSO_ACTION_LINK_CLASS}
                      >
                        <ClipboardCheck className="h-4 w-4" />
                        Calificaciones
                      </Link>
                      <Link
                        href={`/cursos/${curso.id}/informe-final`}
                        className={CURSO_ACTION_LINK_CLASS}
                      >
                        <FileText className="h-4 w-4" />
                        Informe Final
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {isConfirmingDelete ? (
                        <>
                          <span className="text-xs text-[#92400E] font-medium">
                            ¿Eliminar?
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDelete(curso.id)}
                            disabled={isPending}
                            aria-label={`Confirmar eliminar curso ${curso.anioEscolar} ${curso.division} — ${curso.materia}`}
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
                            onClick={() => startEdit(curso)}
                            aria-label={`Editar curso ${curso.anioEscolar} ${curso.division} — ${curso.materia}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-primary hover:text-brand-primary"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(curso.id)}
                            aria-label={`Eliminar curso ${curso.anioEscolar} ${curso.division} — ${curso.materia}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:border-brand-alert/40 hover:bg-brand-alert-soft hover:text-brand-alert-text"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Eliminar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>

      {/* Card de creación ABAJO */}
      <form
        onSubmit={handleSubmit}
        data-testid="create-card"
        className="max-w-3xl rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#0F172A]">Nuevo curso</h2>
          <div className="flex gap-3 text-xs font-medium">
            <Link href="/colegios" className="text-brand-primary hover:text-brand-primary-hover">
              + Colegio
            </Link>
            <Link href="/ciclos" className="text-brand-primary hover:text-brand-primary-hover">
              + Ciclo lectivo
            </Link>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-2 text-sm text-[#92400E]"
          >
            {error}
          </div>
        )}

        {instituciones.length === 0 || ciclos.length === 0 ? (
          <div className="rounded-lg border border-[#E2E8F0] bg-brand-bg p-4 text-sm text-[#475569]">
            Necesitás tener al menos un{" "}
            <Link href="/colegios" className="font-medium text-brand-primary underline">
              Colegio
            </Link>{" "}
            y un{" "}
            <Link href="/ciclos" className="font-medium text-brand-primary underline">
              Ciclo Lectivo
            </Link>{" "}
            para crear cursos.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="curso-colegio" className="block text-sm font-medium text-[#0F172A]">
                  Colegio / Institución *
                </label>
                <select
                  id="curso-colegio"
                  required
                  value={institucionId}
                  onChange={(e) => setInstitucionId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                >
                  {instituciones.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="curso-ciclo" className="block text-sm font-medium text-[#0F172A]">
                  Ciclo lectivo *
                </label>
                <select
                  id="curso-ciclo"
                  required
                  value={cicloLectivoId}
                  onChange={(e) => setCicloLectivoId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm tabular-nums"
                >
                  {ciclos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="curso-anio" className="block text-sm font-medium text-[#0F172A]">
                  Año escolar *
                </label>
                <input
                  id="curso-anio"
                  required
                  value={anioEscolar}
                  onChange={(e) => setAnioEscolar(e.target.value)}
                  placeholder="Ej. 2do"
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="curso-division" className="block text-sm font-medium text-[#0F172A]">
                  División *
                </label>
                <input
                  id="curso-division"
                  required
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                  placeholder="Ej. 2da"
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="curso-materia" className="block text-sm font-medium text-[#0F172A]">
                  Materia *
                </label>
                <input
                  id="curso-materia"
                  required
                  value={materia}
                  onChange={(e) => setMateria(e.target.value)}
                  placeholder="Ej. Geografía"
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="curso-docente" className="block text-sm font-medium text-[#0F172A]">
                  Docente
                </label>
                <select
                  id="curso-docente"
                  value={docenteId}
                  onChange={(e) => setDocenteId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                >
                  <option value="">Sin asignar</option>
                  {docentes.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[#0F172A]">
                  Días y horarios de cursada (para generar la grilla de ausencias)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setHorarios((prev) => [
                      ...prev,
                      { diaSemana: 4, horaInicio: "15:15", horaFin: "17:15" },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-primary hover:text-brand-primary-hover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Agregar día
                </button>
              </div>

              <div className="space-y-2">
                {horarios.map((h, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center"
                  >
                    <select
                      aria-label={`Día de cursada ${idx + 1}`}
                      value={h.diaSemana}
                      onChange={(e) =>
                        setHorarios((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, diaSemana: Number(e.target.value) }
                              : item
                          )
                        )
                      }
                      className="sm:col-span-5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm"
                    >
                      {DIAS_SEMANA.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="time"
                      aria-label={`Hora inicio ${idx + 1}`}
                      value={h.horaInicio}
                      onChange={(e) =>
                        setHorarios((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, horaInicio: e.target.value } : item
                          )
                        )
                      }
                      className="sm:col-span-3 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm tabular-nums"
                    />
                    <input
                      type="time"
                      aria-label={`Hora fin ${idx + 1}`}
                      value={h.horaFin}
                      onChange={(e) =>
                        setHorarios((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, horaFin: e.target.value } : item
                          )
                        )
                      }
                      className="sm:col-span-3 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setHorarios((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Quitar horario ${idx + 1}`}
                      className="sm:col-span-1 inline-flex justify-center rounded p-1.5 text-[#475569] hover:bg-brand-alert-soft hover:text-brand-alert-text"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {isPending ? "Creando..." : "Crear curso"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
