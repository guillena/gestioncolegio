import { prisma } from "@/lib/prisma";
import { DomainConflictError } from "@/lib/services/institutions-and-cycles";
import {
  ForbiddenResourceError,
  assertAlumnoOwnership,
  assertCursoOwnership,
} from "@/lib/services/ownership";

export interface AlumnoCursoItem {
  id: string;
  apellido: string;
  nombre: string;
  documento: string | null;
  archivadoAtIso: string | null;
}

export interface NominaAlumnosCurso {
  activos: AlumnoCursoItem[];
  archivados: AlumnoCursoItem[];
}

export async function listarAlumnosCurso(
  usuarioId: string,
  cursoId: string
): Promise<NominaAlumnosCurso | null> {
  const curso = await prisma.curso.findFirst({
    where: { id: cursoId, institucion: { usuarioId } },
    select: {
      id: true,
      alumnos: {
        orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
        select: {
          id: true,
          apellido: true,
          nombre: true,
          documento: true,
          archivadoAt: true,
        },
      },
    },
  });

  if (!curso) return null;

  const activos: AlumnoCursoItem[] = [];
  const archivados: AlumnoCursoItem[] = [];

  for (const al of curso.alumnos) {
    const item: AlumnoCursoItem = {
      id: al.id,
      apellido: al.apellido,
      nombre: al.nombre,
      documento: al.documento,
      archivadoAtIso: al.archivadoAt ? al.archivadoAt.toISOString() : null,
    };
    if (al.archivadoAt === null) {
      activos.push(item);
    } else {
      archivados.push(item);
    }
  }

  return { activos, archivados };
}

export async function archivarAlumno(usuarioId: string, alumnoId: string) {
  await assertAlumnoOwnership(alumnoId, usuarioId);
  return prisma.alumno.update({
    where: { id: alumnoId },
    data: { archivadoAt: new Date() },
  });
}

export async function recuperarAlumno(usuarioId: string, alumnoId: string) {
  await assertAlumnoOwnership(alumnoId, usuarioId);
  return prisma.alumno.update({
    where: { id: alumnoId },
    data: { archivadoAt: null },
  });
}

export async function eliminarAlumnoArchivado(usuarioId: string, alumnoId: string) {
  const alumno = await prisma.alumno.findFirst({
    where: { id: alumnoId, curso: { institucion: { usuarioId } } },
    select: { id: true, archivadoAt: true },
  });
  if (!alumno) {
    throw new ForbiddenResourceError();
  }
  if (alumno.archivadoAt === null) {
    throw new DomainConflictError(
      "Solo se pueden eliminar definitivamente estudiantes que estén archivados."
    );
  }
  return prisma.alumno.delete({ where: { id: alumnoId } });
}

export async function eliminarTodosAlumnosArchivados(
  usuarioId: string,
  cursoId: string
): Promise<{ eliminados: number }> {
  await assertCursoOwnership(cursoId, usuarioId);
  const res = await prisma.alumno.deleteMany({
    where: {
      cursoId,
      archivadoAt: { not: null },
    },
  });
  return { eliminados: res.count };
}
