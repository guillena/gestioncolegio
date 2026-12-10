"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import {
  UnauthorizedError,
  requireSession,
  setSessionCookie,
} from "@/lib/auth-server";
import {
  AccountValidationError,
  updateUserPassword,
  updateUserProfile,
} from "@/lib/services/accounts";
import { ForbiddenResourceError } from "@/lib/services/ownership";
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
  eliminarDiaSinClase,
  guardarDiaSinClase,
  registrarAusencia,
} from "@/lib/services/attendance-tracking";
import {
  actualizarCursoInformeMeta,
  guardarInformeFinalAlumno,
} from "@/lib/services/final-report";
import { guardarNotasCurso } from "@/lib/services/course-notes";
import { actualizarPreferenciasNotificaciones } from "@/lib/services/notificaciones-inicio";
import {
  archivarAlumno,
  eliminarAlumnoArchivado,
  eliminarTodosAlumnosArchivados,
  recuperarAlumno,
} from "@/lib/services/students";
import {
  actualizarContenido,
  agregarSiguienteUnidadCurso,
  crearContenido,
  crearNapCurso,
  crearTipoActividad,
  eliminarCalificacion,
  eliminarContenido,
  guardarCalificacionCuatrimestreManual,
  registrarCalificacion,
} from "@/lib/services/contents-and-grading";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

function handleError(err: unknown): ActionResult {
  if (
    err instanceof UnauthorizedError ||
    err instanceof ForbiddenResourceError ||
    err instanceof AccountValidationError
  ) {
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

export async function actualizarPerfilAction(input: {
  nombre: string;
  login: string;
}): Promise<ActionResult<{ id: string; nombre: string; login: string }>> {
  try {
    const session = await requireSession();
    const updated = await updateUserProfile(session.uid, input);
    await setSessionCookie({ id: updated.id, login: updated.login });
    revalidatePath("/cuenta");
    revalidatePath("/", "layout");
    return { ok: true, data: updated };
  } catch (err) {
    return handleError(err) as ActionResult<{ id: string; nombre: string; login: string }>;
  }
}

export async function actualizarPasswordAction(input: {
  passwordActual: string;
  passwordNueva: string;
  confirmacion: string;
}): Promise<ActionResult> {
  try {
    const session = await requireSession();
    await updateUserPassword(session.uid, input);
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function crearInstitucionAction(input: {
  nombre: string;
}): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const data = await crearInstitucion(session.uid, input);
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
    const session = await requireSession();
    const data = await actualizarInstitucion(session.uid, id, input);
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
    const session = await requireSession();
    await eliminarInstitucion(session.uid, id);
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
    const session = await requireSession();
    const data = await crearCicloLectivo(session.uid, input);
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
    const session = await requireSession();
    const data = await actualizarCicloLectivo(session.uid, id, input);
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
    const session = await requireSession();
    await eliminarCicloLectivo(session.uid, id);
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
}): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const data = await crearDocente(session.uid, input);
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
  }
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const data = await actualizarDocente(session.uid, id, input);
    revalidatePath("/docentes");
    revalidatePath("/cursos", "layout");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarDocenteAction(id: string): Promise<ActionResult> {
  try {
    const session = await requireSession();
    await eliminarDocente(session.uid, id);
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
    const session = await requireSession();
    const data = await crearCurso(session.uid, input);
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
    const session = await requireSession();
    const data = await actualizarCurso(session.uid, id, input);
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
    const session = await requireSession();
    await eliminarCurso(session.uid, id);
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
    const session = await requireSession();
    const data = await agregarHorarioCurso(session.uid, cursoId, input);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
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
    const session = await requireSession();
    await eliminarHorarioCurso(session.uid, horarioId);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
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
    const session = await requireSession();
    const data = await crearAlumno(session.uid, input);
    revalidatePath(`/cursos/${input.cursoId}/alumnos`);
    revalidatePath(`/cursos/${input.cursoId}/asistencias`);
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
    const session = await requireSession();
    const data = await actualizarAlumno(session.uid, id, input);
    revalidatePath(`/cursos/${cursoId}/alumnos`);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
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
    const session = await requireSession();
    await eliminarAlumno(session.uid, id);
    revalidatePath(`/cursos/${cursoId}/alumnos`);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function archivarAlumnoAction(
  id: string,
  cursoId: string
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const data = await archivarAlumno(session.uid, id);
    revalidatePath(`/cursos/${cursoId}/alumnos`);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function recuperarAlumnoAction(
  id: string,
  cursoId: string
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const data = await recuperarAlumno(session.uid, id);
    revalidatePath(`/cursos/${cursoId}/alumnos`);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarAlumnoArchivadoAction(
  id: string,
  cursoId: string
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    await eliminarAlumnoArchivado(session.uid, id);
    revalidatePath(`/cursos/${cursoId}/alumnos`);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarTodosAlumnosArchivadosAction(
  cursoId: string
): Promise<ActionResult<{ eliminados: number }>> {
  try {
    const session = await requireSession();
    const data = await eliminarTodosAlumnosArchivados(session.uid, cursoId);
    revalidatePath(`/cursos/${cursoId}/alumnos`);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err) as ActionResult<{ eliminados: number }>;
  }
}

export async function guardarDiaSinClaseAction(input: {
  cursoId: string;
  fecha: string;
  motivo: string;
  observacion?: string | null;
}): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const data = await guardarDiaSinClase(session.uid, input);
    revalidatePath(`/cursos/${input.cursoId}/asistencias`);
    revalidatePath(`/cursos/${input.cursoId}/informe-final`);
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function eliminarDiaSinClaseAction(
  cursoId: string,
  fecha: string
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    await eliminarDiaSinClase(session.uid, cursoId, fecha);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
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
    const session = await requireSession();
    if (input.tipo === null) {
      await eliminarAusencia(session.uid, input.alumnoId, input.fecha);
    } else {
      await registrarAusencia(session.uid, {
        alumnoId: input.alumnoId,
        cursoId: input.cursoId,
        fecha: input.fecha,
        tipo: input.tipo,
      });
    }
    revalidatePath(`/cursos/${input.cursoId}/asistencias`);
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
    const session = await requireSession();
    const data = await agregarSiguienteUnidadCurso(session.uid, cursoId);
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
    const session = await requireSession();
    const data = await crearNapCurso(session.uid, input);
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
    const session = await requireSession();
    const data = await crearContenido(session.uid, input);
    revalidatePath(`/cursos/${input.cursoId}/calificaciones`);
    revalidatePath(`/cursos/${input.cursoId}/informe-final`);
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function actualizarContenidoAction(
  id: string,
  input: {
    cursoId: string;
    nombre: string;
    fecha: string;
    unidadId: string;
    tipoActividadId: string;
    napId: string;
  }
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const data = await actualizarContenido(session.uid, id, input);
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
    const session = await requireSession();
    await eliminarContenido(session.uid, id);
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
    const session = await requireSession();
    if (input.nota === null) {
      await eliminarCalificacion(session.uid, input.alumnoId, input.contenidoId);
    } else {
      await registrarCalificacion(session.uid, {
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

export async function guardarCalificacionCuatrimestreAction(input: {
  alumnoId: string;
  cursoId: string;
  cuatrimestre: 1 | 2;
  nota: number | string | null;
}): Promise<ActionResult> {
  try {
    const session = await requireSession();
    await guardarCalificacionCuatrimestreManual(session.uid, {
      alumnoId: input.alumnoId,
      cuatrimestre: input.cuatrimestre,
      nota: input.nota,
    });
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
    const session = await requireSession();
    const data = await actualizarCursoInformeMeta(session.uid, cursoId, input);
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
    const session = await requireSession();
    const data = await guardarInformeFinalAlumno(session.uid, input);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}

export async function guardarNotasCursoAction(
  cursoId: string,
  html: string
): Promise<ActionResult<{ notas: string; notasUpdatedAtIso: string | null }>> {
  try {
    const session = await requireSession();
    const data = await guardarNotasCurso(session.uid, cursoId, html);
    revalidatePath(`/cursos/${cursoId}/notas`);
    return {
      ok: true,
      data: {
        notas: data.notas,
        notasUpdatedAtIso: data.notasUpdatedAtIso,
      },
    };
  } catch (err) {
    return handleError(err) as ActionResult<{
      notas: string;
      notasUpdatedAtIso: string | null;
    }>;
  }
}

export async function actualizarPreferenciasNotificacionesAction(input: {
  alertaAusenciasActiva: boolean;
  alertaAusenciasMinimo: number;
  alertaCalificacionesActiva: boolean;
  alertaCalificacionesMinimo: number;
}): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const data = await actualizarPreferenciasNotificaciones(session.uid, input);
    revalidatePath("/");
    revalidatePath("/configuracion");
    return { ok: true, data };
  } catch (err) {
    return handleError(err);
  }
}
