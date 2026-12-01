"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { UnauthorizedError, requireSession } from "@/lib/auth-server";
import {
  DomainConflictError,
  actualizarCicloLectivo,
  actualizarCurso,
  actualizarDocente,
  actualizarInstitucion,
  agregarHorarioCurso,
  crearCicloLectivo,
  crearCurso,
  crearDocente,
  crearInstitucion,
  eliminarCicloLectivo,
  eliminarCurso,
  eliminarDocente,
  eliminarHorarioCurso,
  eliminarInstitucion,
} from "@/lib/services/institutions-and-cycles";
import {
  actualizarAlumno,
  crearAlumno,
  eliminarAlumno,
  eliminarAusencia,
  registrarAusencia,
} from "@/lib/services/attendance-tracking";
import {
  actualizarCursoInformeMeta,
  guardarInformeFinalAlumno,
} from "@/lib/services/final-report";
import {
  agregarSiguienteUnidadCurso,
  crearContenido,
  crearNapCurso,
  crearTipoActividad,
  eliminarCalificacion,
  eliminarContenido,
  registrarCalificacion,
} from "@/lib/services/contents-and-grading";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

function handleError(err: unknown): ActionResult {
  if (err instanceof UnauthorizedError) {
    return { ok: false, error: err.message };
  }
  if (err instanceof ZodError) {
    return { ok: false, error: err.issues[0]?.message ?? "Datos inválidos." };
  }
  if (err instanceof DomainConflictError || err instanceof RangeError) {
    return { ok: false, error: err.message };
  }
  console.error(err);
  return { ok: false, error: "Ocurrió un error inesperado al procesar la solicitud." };
}

export async function crearInstitucionAction(input: {
  nombre: string;
}): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await crearInstitucion(input);
    revalidatePath("/colegios");
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function actualizarInstitucionAction(
  id: string,
  input: { nombre: string }
): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await actualizarInstitucion(id, input);
    revalidatePath("/colegios");
    revalidatePath("/cursos", "layout");
    revalidatePath("/docentes");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarInstitucionAction(id: string): Promise<ActionResult> {
  try {
    await requireSession();
    await eliminarInstitucion(id);
    revalidatePath("/colegios");
    revalidatePath("/cursos");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function crearCicloLectivoAction(input: {
  anio: number;
  c1Inicio: string;
  c1Fin: string;
  c2Inicio: string;
  c2Fin: string;
}): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await crearCicloLectivo(input);
    revalidatePath("/ciclos");
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function actualizarCicloLectivoAction(
  id: string,
  input: {
    anio: number;
    c1Inicio: string;
    c1Fin: string;
    c2Inicio: string;
    c2Fin: string;
  }
): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await actualizarCicloLectivo(id, input);
    revalidatePath("/ciclos");
    revalidatePath("/cursos", "layout");
    revalidatePath("/docentes");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarCicloLectivoAction(id: string): Promise<ActionResult> {
  try {
    await requireSession();
    await eliminarCicloLectivo(id);
    revalidatePath("/ciclos");
    revalidatePath("/cursos");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function crearDocenteAction(input: {
  apellido: string;
  nombre: string;
  email?: string;
  legajo?: string;
}): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await crearDocente(input);
    revalidatePath("/docentes");
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function actualizarDocenteAction(
  id: string,
  input: {
    apellido: string;
    nombre: string;
    email?: string;
    legajo?: string;
  }
): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await actualizarDocente(id, input);
    revalidatePath("/docentes");
    revalidatePath("/cursos", "layout");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarDocenteAction(id: string): Promise<ActionResult> {
  try {
    await requireSession();
    await eliminarDocente(id);
    revalidatePath("/docentes");
    revalidatePath("/cursos", "layout");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function crearCursoAction(input: {
  institucionId: string;
  cicloLectivoId: string;
  anioEscolar: string;
  division: string;
  materia: string;
  docenteId?: string;
  preceptor?: string;
  horarios?: { diaSemana: number; horaInicio: string; horaFin: string }[];
}): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await crearCurso(input);
    revalidatePath("/cursos");
    revalidatePath("/colegios");
    revalidatePath("/ciclos");
    revalidatePath("/docentes");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function actualizarCursoAction(
  id: string,
  input: {
    institucionId: string;
    cicloLectivoId: string;
    anioEscolar: string;
    division: string;
    materia: string;
    docenteId?: string;
    preceptor?: string;
    horarios?: { diaSemana: number; horaInicio: string; horaFin: string }[];
  }
): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await actualizarCurso(id, input);
    revalidatePath("/cursos", "layout");
    revalidatePath("/colegios");
    revalidatePath("/ciclos");
    revalidatePath("/docentes");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarCursoAction(id: string): Promise<ActionResult> {
  try {
    await requireSession();
    await eliminarCurso(id);
    revalidatePath("/cursos");
    revalidatePath("/colegios");
    revalidatePath("/ciclos");
    revalidatePath("/docentes");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function agregarHorarioCursoAction(
  cursoId: string,
  input: { diaSemana: number; horaInicio: string; horaFin: string }
): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await agregarHorarioCurso(cursoId, input);
    revalidatePath(`/cursos/${cursoId}/ausencias`);
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarHorarioCursoAction(
  cursoId: string,
  horarioId: string
): Promise<ActionResult> {
  try {
    await requireSession();
    await eliminarHorarioCurso(horarioId);
    revalidatePath(`/cursos/${cursoId}/ausencias`);
    revalidatePath("/cursos");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function crearAlumnoAction(input: {
  cursoId: string;
  apellido: string;
  nombre: string;
  documento?: string;
}): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await crearAlumno(input);
    revalidatePath(`/cursos/${input.cursoId}/ausencias`);
    revalidatePath(`/cursos/${input.cursoId}/calificaciones`);
    revalidatePath(`/cursos/${input.cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function actualizarAlumnoAction(
  id: string,
  cursoId: string,
  input: { apellido: string; nombre: string; documento?: string }
): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await actualizarAlumno(id, input);
    revalidatePath(`/cursos/${cursoId}/ausencias`);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarAlumnoAction(
  id: string,
  cursoId: string
): Promise<ActionResult> {
  try {
    await requireSession();
    await eliminarAlumno(id);
    revalidatePath(`/cursos/${cursoId}/ausencias`);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function guardarAusenciaAction(input: {
  alumnoId: string;
  cursoId: string;
  fecha: string;
  tipo: "AUSENTE" | "JUSTIFICADA" | "TARDE" | null;
}): Promise<ActionResult> {
  try {
    await requireSession();
    if (input.tipo === null) {
      await eliminarAusencia(input.alumnoId, input.fecha);
    } else {
      await registrarAusencia({
        alumnoId: input.alumnoId,
        cursoId: input.cursoId,
        fecha: input.fecha,
        tipo: input.tipo,
      });
    }
    revalidatePath(`/cursos/${input.cursoId}/ausencias`);
    revalidatePath(`/cursos/${input.cursoId}/informe-final`);
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function crearTipoActividadAction(input: {
  nombre: string;
  cursoId?: string;
}): Promise<ActionResult<{ id: string; nombre: string }>> {
  try {
    await requireSession();
    const data = await crearTipoActividad({ nombre: input.nombre });
    if (input.cursoId) {
      revalidatePath(`/cursos/${input.cursoId}/calificaciones`);
    }
    return { ok: true, data };
  } catch (err) {
    return handleError(err) as ActionResult<{ id: string; nombre: string }>;
  }
}

export async function agregarUnidadCursoAction(
  cursoId: string
): Promise<ActionResult<{ id: string; numero: number; romano: string }>> {
  try {
    await requireSession();
    const data = await agregarSiguienteUnidadCurso(cursoId);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    return { ok: true, data };
  } catch (err) {
    return handleError(err) as ActionResult<{ id: string; numero: number; romano: string }>;
  }
}

export async function crearNapCursoAction(input: {
  cursoId: string;
  codigo: string;
  descripcion: string;
}): Promise<ActionResult<{ id: string; codigo: string; descripcion: string }>> {
  try {
    await requireSession();
    const data = await crearNapCurso(input);
    revalidatePath(`/cursos/${input.cursoId}/calificaciones`);
    return { ok: true, data };
  } catch (err) {
    return handleError(err) as ActionResult<{
      id: string;
      codigo: string;
      descripcion: string;
    }>;
  }
}

export async function crearContenidoAction(input: {
  cursoId: string;
  nombre: string;
  fecha: string;
  unidadId: string;
  tipoActividadId: string;
  napId: string;
}): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await crearContenido(input);
    revalidatePath(`/cursos/${input.cursoId}/calificaciones`);
    revalidatePath(`/cursos/${input.cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarContenidoAction(
  id: string,
  cursoId: string
): Promise<ActionResult> {
  try {
    await requireSession();
    await eliminarContenido(id);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function guardarCalificacionAction(input: {
  alumnoId: string;
  contenidoId: string;
  cursoId: string;
  nota: number | null;
}): Promise<ActionResult> {
  try {
    await requireSession();
    if (input.nota === null) {
      await eliminarCalificacion(input.alumnoId, input.contenidoId);
    } else {
      await registrarCalificacion({
        alumnoId: input.alumnoId,
        contenidoId: input.contenidoId,
        nota: input.nota,
      });
    }
    revalidatePath(`/cursos/${input.cursoId}/calificaciones`);
    revalidatePath(`/cursos/${input.cursoId}/informe-final`);
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function actualizarCursoInformeMetaAction(
  cursoId: string,
  input: { preceptor?: string | null; clasesEfectivas?: number | string | null }
): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await actualizarCursoInformeMeta(cursoId, input);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function guardarInformeFinalAlumnoAction(
  cursoId: string,
  input: {
    alumnoId: string;
    intenC1?: number | string | null;
    califFinalManual?: number | string | null;
    diciembre?: number | string | null;
    febrero?: number | string | null;
    trayectoria?: string | null;
    califDefManual?: number | string | null;
    observaciones?: string | null;
  }
): Promise<ActionResult> {
  try {
    await requireSession();
    const data = await guardarInformeFinalAlumno(input);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}
