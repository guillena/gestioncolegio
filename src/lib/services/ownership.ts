import { prisma } from "@/lib/prisma";

export class ForbiddenResourceError extends Error {
  constructor(message = "Recurso no encontrado o sin permisos de acceso.") {
    super(message);
    this.name = "ForbiddenResourceError";
  }
}

export async function assertInstitucionOwnership(id: string, usuarioId: string) {
  const found = await prisma.institucion.findFirst({
    where: { id, usuarioId },
    select: { id: true },
  });
  if (!found) throw new ForbiddenResourceError();
}

export async function assertCicloOwnership(id: string, usuarioId: string) {
  const found = await prisma.cicloLectivo.findFirst({
    where: { id, usuarioId },
    select: { id: true },
  });
  if (!found) throw new ForbiddenResourceError();
}

export async function assertDocenteOwnership(id: string, usuarioId: string) {
  const found = await prisma.docente.findFirst({
    where: { id, usuarioId },
    select: { id: true },
  });
  if (!found) throw new ForbiddenResourceError();
}

export async function assertCursoOwnership(cursoId: string, usuarioId: string) {
  const found = await prisma.curso.findFirst({
    where: { id: cursoId, institucion: { usuarioId } },
    select: { id: true },
  });
  if (!found) throw new ForbiddenResourceError();
}

export async function assertAlumnoOwnership(alumnoId: string, usuarioId: string) {
  const found = await prisma.alumno.findFirst({
    where: { id: alumnoId, curso: { institucion: { usuarioId } } },
    select: { id: true },
  });
  if (!found) throw new ForbiddenResourceError();
}

export async function assertContenidoOwnership(contenidoId: string, usuarioId: string) {
  const found = await prisma.contenido.findFirst({
    where: { id: contenidoId, curso: { institucion: { usuarioId } } },
    select: { id: true },
  });
  if (!found) throw new ForbiddenResourceError();
}

export async function assertHorarioOwnership(horarioId: string, usuarioId: string) {
  const found = await prisma.horarioCursada.findFirst({
    where: { id: horarioId, curso: { institucion: { usuarioId } } },
    select: { id: true },
  });
  if (!found) throw new ForbiddenResourceError();
}
