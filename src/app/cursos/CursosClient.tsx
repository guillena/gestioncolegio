"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import {
  actualizarCursoAction,
  crearCursoAction,
  eliminarCursoAction,
} from "@/app/actions";
import { CrudModal } from "@/components/CrudModal";
import { DIAS_SEMANA } from "@/lib/domain/ciclo-lectivo";
import {
  ANIOS_ESCOLARES,
  MATERIAS_SECUNDARIA_ARGENTINA,
  filtrarMateriasSecundaria,
  normalizarAnioEscolar,
} from "@/lib/domain/materias-secundaria";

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

  // Filters & list state
  const [filtroInstitucion, setFiltroInstitucion] = useState("");
  const [filtroCiclo, setFiltroCiclo] = useState("");
  const [listError, setListError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal state (shared for create & edit)
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [institucionId, setInstitucionId] = useState(instituciones[0]?.id ?? "");
  const [cicloLectivoId, setCicloLectivoId] = useState(ciclos[0]?.id ?? "");
  const [anioEscolar, setAnioEscolar] = useState("1°");
  const [division, setDivision] = useState("");
  const [materia, setMateria] = useState("");
  const [materiasOpen, setMateriasOpen] = useState(false);
  const [mostrarTodasMaterias, setMostrarTodasMaterias] = useState(false);
  const [docenteId, setDocenteId] = useState("");
  const [horarios, setHorarios] = useState<HorarioForm[]>([
    { diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" },
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  const cursosFiltrados = useMemo(
    () =>
      cursos.filter(
        (c) =>
          (!filtroInstitucion || c.institucion.id === filtroInstitucion) &&
          (!filtroCiclo || c.cicloLectivo.id === filtroCiclo)
      ),
    [cursos, filtroInstitucion, filtroCiclo]
  );

  const materiasSugeridas = useMemo(
    () =>
      mostrarTodasMaterias
        ? [...MATERIAS_SECUNDARIA_ARGENTINA]
        : filtrarMateriasSecundaria(materia),
    [materia, mostrarTodasMaterias]
  );

  const debeMostrarDropdownMaterias =
    materiasOpen &&
    materiasSugeridas.length > 0 &&
    (mostrarTodasMaterias ||
      !(materiasSugeridas.length === 1 && materiasSugeridas[0] === materia.trim()));

  const openCreateModal = () => {
    setModalMode("create");
    setEditingId(null);
    setInstitucionId(instituciones[0]?.id ?? "");
    setCicloLectivoId(ciclos[0]?.id ?? "");
    setAnioEscolar("1°");
    setDivision("");
    setMateria("");
    setMateriasOpen(false);
    setMostrarTodasMaterias(false);
    setDocenteId(docentes.length === 1 ? docentes[0].id : "");
    setHorarios([{ diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" }]);
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const openEditModal = (curso: CursoItem) => {
    setModalMode("edit");
    setEditingId(curso.id);
    setInstitucionId(curso.institucion.id);
    setCicloLectivoId(curso.cicloLectivo.id);
    setAnioEscolar(normalizarAnioEscolar(curso.anioEscolar));
    setDivision(curso.division);
    setMateria(curso.materia);
    setMateriasOpen(false);
    setMostrarTodasMaterias(false);
    setDocenteId(curso.docente?.id ?? "");
    setHorarios(
      curso.horarios.map((h) => ({
        diaSemana: h.diaSemana,
        horaInicio: h.horaInicio,
        horaFin: h.horaFin,
      }))
    );
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingId(null);
    setMateriasOpen(false);
    setMostrarTodasMaterias(false);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    startTransition(async () => {
      if (modalMode === "edit" && editingId) {
        const res = await actualizarCursoAction(editingId, {
          institucionId,
          cicloLectivoId,
          anioEscolar,
          division,
          materia,
          docenteId: docenteId || undefined,
          horarios,
        });
        if (!res.ok) {
          setFormError(res.error ?? "No se pudo actualizar el curso.");
          return;
        }
      } else {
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
          setFormError(res.error ?? "No se pudo crear el curso.");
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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Cursos</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Hacé clic en un curso para gestionar sus asistencias, calificaciones e informe final.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" />
          Nuevo curso
        </button>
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
          className="rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-4 py-2.5 text-sm text-brand-alert-text"
        >
          {listError}
        </div>
      )}

      {cursosFiltrados.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center space-y-3">
          <p className="text-sm text-[#475569]">
            {cursos.length === 0
              ? "Todavía no tenés cursos cargados."
              : "No hay cursos que coincidan con los filtros seleccionados."}
          </p>
          {cursos.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover transition-colors"
            >
              <Plus className="h-4 w-4" />
              Nuevo curso
            </button>
          )}
        </div>
      ) : (
        <div
          data-testid="items-list"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {cursosFiltrados.map((curso) => {
            const isConfirmingDelete = confirmDeleteId === curso.id;
            const tituloCurso = `${curso.anioEscolar} ${curso.division} — ${curso.materia}`;

            return (
              <article
                key={curso.id}
                data-testid={`curso-card-${curso.id}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 hover:border-brand-primary/60 transition-colors"
              >
                <Link
                  href={`/cursos/${curso.id}`}
                  className="min-w-0 flex-1 group"
                >
                  <h3 className="truncate text-sm font-semibold text-[#0F172A] group-hover:text-brand-primary transition-colors">
                    {tituloCurso}
                  </h3>
                  <p className="mt-1 truncate text-xs text-[#475569] tabular-nums">
                    {curso.institucion.nombre} · Ciclo {curso.cicloLectivo.anio}
                  </p>
                </Link>

                <div className="flex shrink-0 items-center gap-1">
                  {isConfirmingDelete ? (
                    <>
                      <span className="mr-1 text-xs font-medium text-[#92400E]">
                        ¿Eliminar?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(curso.id)}
                        disabled={isPending}
                        aria-label={`Confirmar eliminar curso ${tituloCurso}`}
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
                        onClick={() => openEditModal(curso)}
                        aria-label={`Editar curso ${tituloCurso}`}
                        title="Editar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-brand-primary-soft hover:text-brand-primary transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setListError(null);
                          setConfirmDeleteId(curso.id);
                        }}
                        aria-label={`Eliminar curso ${tituloCurso}`}
                        title="Eliminar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-brand-alert-soft hover:text-brand-alert-text transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <CrudModal
        open={modalMode !== null}
        title={modalMode === "edit" ? "Editar curso" : "Nuevo curso"}
        onClose={closeModal}
        maxWidth="2xl"
      >
        {modalMode === "create" && (instituciones.length === 0 || ciclos.length === 0) ? (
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
                <label htmlFor="curso-colegio" className="block text-sm font-medium text-[#0F172A]">
                  Colegio / Institución *
                </label>
                <select
                  id="curso-colegio"
                  required
                  value={institucionId}
                  onChange={(e) => setInstitucionId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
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
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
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
                <select
                  id="curso-anio"
                  required
                  value={anioEscolar}
                  onChange={(e) => setAnioEscolar(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm tabular-nums focus:border-brand-primary focus:outline-none"
                >
                  {!(ANIOS_ESCOLARES as readonly string[]).includes(anioEscolar) &&
                    anioEscolar && (
                      <option value={anioEscolar}>{anioEscolar}</option>
                    )}
                  {ANIOS_ESCOLARES.map((anio) => (
                    <option key={anio} value={anio}>
                      {anio}
                    </option>
                  ))}
                </select>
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
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
                />
              </div>
              <div
                className="relative"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setMateriasOpen(false);
                    setMostrarTodasMaterias(false);
                  }
                }}
              >
                <label htmlFor="curso-materia" className="block text-sm font-medium text-[#0F172A]">
                  Materia *
                </label>
                <div className="relative mt-1">
                  <input
                    id="curso-materia"
                    required
                    autoComplete="off"
                    value={materia}
                    onChange={(e) => {
                      setMateria(e.target.value);
                      setMostrarTodasMaterias(false);
                      setMateriasOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setMateriasOpen(false);
                        setMostrarTodasMaterias(false);
                      }
                    }}
                    placeholder="Elegí o escribí una materia..."
                    className="w-full rounded-lg border border-[#E2E8F0] py-2 pl-3 pr-9 text-sm focus:border-brand-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Mostrar materias sugeridas"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      if (debeMostrarDropdownMaterias) {
                        setMateriasOpen(false);
                        setMostrarTodasMaterias(false);
                      } else {
                        setMostrarTodasMaterias(true);
                        setMateriasOpen(true);
                      }
                    }}
                    className="absolute inset-y-0 right-0 flex items-center px-2.5 text-[#475569] hover:text-[#0F172A]"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        debeMostrarDropdownMaterias ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>

                {debeMostrarDropdownMaterias && (
                  <ul
                    role="listbox"
                    aria-label="Materias sugeridas"
                    className="absolute z-30 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-[#E2E8F0] bg-white py-1 shadow-lg"
                  >
                    {materiasSugeridas.map((op) => {
                      const seleccionada = op === materia;
                      return (
                        <li
                          key={op}
                          role="option"
                          aria-selected={seleccionada}
                        >
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setMateria(op);
                              setMateriasOpen(false);
                              setMostrarTodasMaterias(false);
                            }}
                            className={`w-full px-3 py-1.5 text-left text-sm transition-colors ${
                              seleccionada
                                ? "bg-brand-primary-soft font-medium text-brand-primary"
                                : "text-[#0F172A] hover:bg-slate-100"
                            }`}
                          >
                            {op}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
              <div>
                <label htmlFor="curso-docente" className="block text-sm font-medium text-[#0F172A]">
                  Docente
                </label>
                <select
                  id="curso-docente"
                  value={docenteId}
                  onChange={(e) => setDocenteId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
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
                  Días y horarios de cursada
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
                    : "Crear curso"}
              </button>
            </div>
          </form>
        )}
      </CrudModal>
    </div>
  );
}
