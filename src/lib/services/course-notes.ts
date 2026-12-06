import { prisma } from "@/lib/prisma";
import {
  MAX_NOTAS_CURSO_LENGTH,
  sanitizarHtmlNotasCurso,
} from "@/lib/domain/notas-curso";
import { assertCursoOwnership } from "@/lib/services/ownership";

export async function obtenerNotasCurso(usuarioId: string, cursoId: string) {
  const curso = await prisma.curso.findFirst({
    where: { id: cursoId, institucion: { usuarioId } },
    select: {
      id: true,
      notas: true,
      notasUpdatedAt: true,
    },
  });
  if (!curso) return null;
  return {
    cursoId: curso.id,
    notas: curso.notas ?? "",
    notasUpdatedAtIso: curso.notasUpdatedAt
      ? curso.notasUpdatedAt.toISOString()
      : null,
  };
}

export async function guardarNotasCurso(
  usuarioId: string,
  cursoId: string,
  rawHtml: string
) {
  if (typeof rawHtml !== "string") {
    throw new RangeError("El contenido de la nota es inválido.");
  }
  if (rawHtml.length > MAX_NOTAS_CURSO_LENGTH) {
    throw new RangeError(
      "La nota supera el límite máximo permitido de 50.000 caracteres."
    );
  }

  await assertCursoOwnership(cursoId, usuarioId);

  const sanitizado = sanitizarHtmlNotasCurso(rawHtml);
  const now = new Date();

  const updated = await prisma.curso.update({
    where: { id: cursoId },
    data: {
      notas: sanitizado || null,
      notasUpdatedAt: now,
    },
    select: {
      id: true,
      notas: true,
      notasUpdatedAt: true,
    },
  });

  return {
    cursoId: updated.id,
    notas: updated.notas ?? "",
    notasUpdatedAtIso: updated.notasUpdatedAt
      ? updated.notasUpdatedAt.toISOString()
      : null,
  };
}
