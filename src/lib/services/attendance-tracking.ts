import { MotivoSinClase, TipoAusencia } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  generarFechasCursada,
  parseUtcDate,
  toIsoDate,
} from "@/lib/domain/ciclo-lectivo";
import type { MotivoSinClaseValue } from "@/lib/domain/dias-sin-clase";
import {
  alumnoSchema,
  ausenciaSchema,
  diaSinClaseSchema,
} from "@/lib/validations/schemas";
import {
  assertAlumnoOwnership,
  assertCursoOwnership,
} from "@/lib/services/ownership";
import { eliminarAlumnoArchivado } from "@/lib/services/students";

export async function crearAlumno(usuarioId: string, input: unknown) {
  const data = alumnoSchema.parse(input);
  await assertCursoOwnership(data.cursoId, usuarioId);
  return prisma.alumno.create({ data });
}

export async function actualizarAlumno(
  usuarioId: string,
  id: string,
  input: { apellido: string; nombre: string; documento?: string }
) {
  const apellido = input.apellido.trim();
  const nombre = input.nombre.trim();
  if (!apellido || !nombre) {
    throw new RangeError("El apellido y el nombre del alumno son obligatorios.");
  }
  await assertAlumnoOwnership(id, usuarioId);
  return prisma.alumno.update({
    where: { id },
    data: {
      apellido,
      nombre,
      documento: input.documento?.trim() || null,
    },
  });
}

export async function eliminarAlumno(usuarioId: string, id: string) {
  return eliminarAlumnoArchivado(usuarioId, id);
}

export async function registrarAusencia(usuarioId: string, input: unknown) {
  const data = ausenciaSchema.parse(input);
  await assertCursoOwnership(data.cursoId, usuarioId);
  await assertAlumnoOwnership(data.alumnoId, usuarioId);
  const fecha = parseUtcDate(data.fecha);
  const sinClase = await prisma.diaSinClase.findUnique({
    where: {
      cursoId_fecha: {
        cursoId: data.cursoId,
        fecha,
      },
    },
  });
  if (sinClase) {
    throw new RangeError(
      "No se puede registrar asistencia en una fecha marcada como día sin clase."
    );
  }
  return prisma.ausencia.upsert({
    where: {
      alumnoId_fecha: {
        alumnoId: data.alumnoId,
        fecha,
      },
    },
    update: { tipo: data.tipo as TipoAusencia },
    create: {
      alumnoId: data.alumnoId,
      cursoId: data.cursoId,
      fecha,
      tipo: data.tipo as TipoAusencia,
    },
  });
}

export async function guardarDiaSinClase(usuarioId: string, input: unknown) {
  const data = diaSinClaseSchema.parse(input);
  await assertCursoOwnership(data.cursoId, usuarioId);
  const fecha = parseUtcDate(data.fecha);
  return prisma.diaSinClase.upsert({
    where: {
      cursoId_fecha: {
        cursoId: data.cursoId,
        fecha,
      },
    },
    update: {
      motivo: data.motivo as MotivoSinClase,
      observacion: data.observacion ?? null,
    },
    create: {
      cursoId: data.cursoId,
      fecha,
      motivo: data.motivo as MotivoSinClase,
      observacion: data.observacion ?? null,
    },
  });
}

export async function eliminarDiaSinClase(
  usuarioId: string,
  cursoId: string,
  fechaIso: string
) {
  await assertCursoOwnership(cursoId, usuarioId);
  return prisma.diaSinClase.deleteMany({
    where: {
      cursoId,
      fecha: parseUtcDate(fechaIso),
    },
  });
}

export async function eliminarAusencia(
  usuarioId: string,
  alumnoId: string,
  fechaIso: string
) {
  await assertAlumnoOwnership(alumnoId, usuarioId);
  return prisma.ausencia.deleteMany({
    where: {
      alumnoId,
      fecha: parseUtcDate(fechaIso),
    },
  });
}

export interface FilaAusenciasAlumno {
  alumnoId: string;
  apellido: string;
  nombre: string;
  documento: string | null;
  porFecha: Record<string, "AUSENTE" | "JUSTIFICADA" | "TARDE">;
  totales: {
    ausentes: number;
    justificadas: number;
    tardes: number;
  };
}

export interface DiaSinClaseInfo {
  motivo: MotivoSinClaseValue;
  observacion: string | null;
}

export interface GrillaAusenciasCurso {
  cuatrimestre: 1 | 2;
  fechas: string[];
  diasSinClase: Record<string, DiaSinClaseInfo>;
  clasesEfectivas: number;
  alumnos: FilaAusenciasAlumno[];
}

export async function obtenerGrillaAusencias(
  usuarioId: string,
  cursoId: string,
  cuatrimestre: 1 | 2
): Promise<GrillaAusenciasCurso | null> {
  const curso = await prisma.curso.findFirst({
    where: { id: cursoId, institucion: { usuarioId } },
    include: {
      cicloLectivo: true,
      horarios: true,
      alumnos: {
        where: { archivadoAt: null },
        orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
      },
      ausencias: true,
      diasSinClase: true,
    },
  });
  if (!curso) return null;

  const diasSemana = curso.horarios.map((h) => h.diaSemana);
  const fechas = generarFechasCursada(curso.cicloLectivo, cuatrimestre, diasSemana);
  const fechasSet = new Set(fechas);

  const diasSinClase: Record<string, DiaSinClaseInfo> = {};
  for (const d of curso.diasSinClase) {
    const iso = toIsoDate(d.fecha);
    if (!fechasSet.has(iso)) continue;
    diasSinClase[iso] = {
      motivo: d.motivo as MotivoSinClaseValue,
      observacion: d.observacion,
    };
  }
  const clasesEfectivas = Math.max(0, fechas.length - Object.keys(diasSinClase).length);

  const alumnos: FilaAusenciasAlumno[] = curso.alumnos.map((al) => {
    const porFecha: Record<string, "AUSENTE" | "JUSTIFICADA" | "TARDE"> = {};
    let ausentes = 0;
    let justificadas = 0;
    let tardes = 0;

    for (const au of curso.ausencias) {
      if (au.alumnoId !== al.id) continue;
      const iso = toIsoDate(au.fecha);
      if (!fechasSet.has(iso)) continue;
      porFecha[iso] = au.tipo;
      if (iso in diasSinClase) continue;
      if (au.tipo === "AUSENTE") ausentes++;
      else if (au.tipo === "JUSTIFICADA") justificadas++;
      else if (au.tipo === "TARDE") tardes++;
    }

    return {
      alumnoId: al.id,
      apellido: al.apellido,
      nombre: al.nombre,
      documento: al.documento,
      porFecha,
      totales: { ausentes, justificadas, tardes },
    };
  });

  return {
    cuatrimestre,
    fechas,
    diasSinClase,
    clasesEfectivas,
    alumnos,
  };
}
