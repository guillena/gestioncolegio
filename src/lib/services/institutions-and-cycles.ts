import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseUtcDate, toIsoDate } from "@/lib/domain/ciclo-lectivo";
import {
  cicloLectivoSchema,
  cursoSchema,
  docenteSchema,
  horarioCursadaSchema,
  institucionSchema,
} from "@/lib/validations/schemas";

export class DomainConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainConflictError";
  }
}

export async function listarInstituciones() {
  return prisma.institucion.findMany({
    orderBy: { nombre: "asc" },
    include: {
      _count: { select: { cursos: true } },
    },
  });
}

export async function crearInstitucion(input: unknown) {
  const data = institucionSchema.parse(input);
  try {
    return await prisma.institucion.create({ data });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError(`Ya existe una institución llamada "${data.nombre}".`);
    }
    throw err;
  }
}

export async function actualizarInstitucion(id: string, input: unknown) {
  const data = institucionSchema.parse(input);
  try {
    return await prisma.institucion.update({
      where: { id },
      data,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError(`Ya existe otra institución llamada "${data.nombre}".`);
    }
    throw err;
  }
}

export async function eliminarInstitucion(id: string) {
  const cursosCount = await prisma.curso.count({ where: { institucionId: id } });
  if (cursosCount > 0) {
    throw new DomainConflictError(
      `No se puede eliminar este colegio porque tiene ${cursosCount} ${cursosCount === 1 ? "curso asociado" : "cursos asociados"}.`
    );
  }
  return prisma.institucion.delete({ where: { id } });
}

export async function listarCiclosLectivos() {
  const ciclos = await prisma.cicloLectivo.findMany({
    orderBy: { anio: "desc" },
    include: {
      _count: { select: { cursos: true } },
    },
  });
  return ciclos.map((c) => ({
    ...c,
    c1InicioIso: toIsoDate(c.c1Inicio),
    c1FinIso: toIsoDate(c.c1Fin),
    c2InicioIso: toIsoDate(c.c2Inicio),
    c2FinIso: toIsoDate(c.c2Fin),
  }));
}

export async function crearCicloLectivo(input: unknown) {
  const data = cicloLectivoSchema.parse(input);
  try {
    return await prisma.cicloLectivo.create({
      data: {
        anio: data.anio,
        c1Inicio: parseUtcDate(data.c1Inicio),
        c1Fin: parseUtcDate(data.c1Fin),
        c2Inicio: parseUtcDate(data.c2Inicio),
        c2Fin: parseUtcDate(data.c2Fin),
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError(`El ciclo lectivo ${data.anio} ya está registrado.`);
    }
    throw err;
  }
}

export async function actualizarCicloLectivo(id: string, input: unknown) {
  const data = cicloLectivoSchema.parse(input);
  try {
    return await prisma.cicloLectivo.update({
      where: { id },
      data: {
        anio: data.anio,
        c1Inicio: parseUtcDate(data.c1Inicio),
        c1Fin: parseUtcDate(data.c1Fin),
        c2Inicio: parseUtcDate(data.c2Inicio),
        c2Fin: parseUtcDate(data.c2Fin),
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError(`Ya existe otro ciclo lectivo para el año ${data.anio}.`);
    }
    throw err;
  }
}

export async function eliminarCicloLectivo(id: string) {
  const cursosCount = await prisma.curso.count({ where: { cicloLectivoId: id } });
  if (cursosCount > 0) {
    throw new DomainConflictError(
      `No se puede eliminar este ciclo lectivo porque tiene ${cursosCount} ${cursosCount === 1 ? "curso asociado" : "cursos asociados"}.`
    );
  }
  return prisma.cicloLectivo.delete({ where: { id } });
}

export async function listarDocentes() {
  return prisma.docente.findMany({
    orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
    include: {
      cursos: {
        orderBy: [{ cicloLectivo: { anio: "desc" } }, { anioEscolar: "asc" }],
        include: {
          institucion: { select: { nombre: true } },
          cicloLectivo: { select: { anio: true } },
        },
      },
    },
  });
}

export async function crearDocente(input: unknown) {
  const data = docenteSchema.parse(input);
  try {
    return await prisma.docente.create({ data });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError("Ya existe un docente con ese correo electrónico.");
    }
    throw err;
  }
}

export async function actualizarDocente(id: string, input: unknown) {
  const data = docenteSchema.parse(input);
  try {
    return await prisma.docente.update({
      where: { id },
      data: {
        apellido: data.apellido,
        nombre: data.nombre,
        email: data.email ?? null,
        legajo: data.legajo ?? null,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError("Ya existe otro docente con ese correo electrónico.");
    }
    throw err;
  }
}

export async function eliminarDocente(id: string) {
  return prisma.docente.delete({ where: { id } });
}

export async function listarCursos(filtros?: {
  institucionId?: string;
  cicloLectivoId?: string;
}) {
  return prisma.curso.findMany({
    where: {
      institucionId: filtros?.institucionId || undefined,
      cicloLectivoId: filtros?.cicloLectivoId || undefined,
    },
    orderBy: [
      { cicloLectivo: { anio: "desc" } },
      { institucion: { nombre: "asc" } },
      { anioEscolar: "asc" },
      { division: "asc" },
      { materia: "asc" },
    ],
    include: {
      institucion: true,
      cicloLectivo: true,
      docente: true,
      horarios: { orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }] },
      _count: {
        select: { alumnos: true, contenidos: true, ausencias: true },
      },
    },
  });
}

export async function obtenerCursoDetalle(cursoId: string) {
  const curso = await prisma.curso.findUnique({
    where: { id: cursoId },
    include: {
      institucion: true,
      cicloLectivo: true,
      docente: true,
      horarios: { orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }] },
      alumnos: { orderBy: [{ apellido: "asc" }, { nombre: "asc" }] },
      unidades: { orderBy: { numero: "asc" } },
      naps: { orderBy: { codigo: "asc" } },
    },
  });
  return curso;
}

export async function crearCurso(input: unknown) {
  const data = cursoSchema.parse(input);
  try {
    return await prisma.curso.create({
      data: {
        institucionId: data.institucionId,
        cicloLectivoId: data.cicloLectivoId,
        anioEscolar: data.anioEscolar,
        division: data.division,
        materia: data.materia,
        docenteId: data.docenteId ?? null,
        preceptor: data.preceptor ?? null,
        clasesEfectivas: data.clasesEfectivas ?? null,
        horarios:
          data.horarios.length > 0
            ? {
                create: data.horarios.map((h) => ({
                  diaSemana: h.diaSemana,
                  horaInicio: h.horaInicio,
                  horaFin: h.horaFin,
                })),
              }
            : undefined,
        // Inicializa Unidades I, II, III, IV automáticamente
        unidades: {
          create: [{ numero: 1 }, { numero: 2 }, { numero: 3 }, { numero: 4 }],
        },
      },
      include: {
        institucion: true,
        cicloLectivo: true,
        docente: true,
        horarios: true,
        unidades: { orderBy: { numero: "asc" } },
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError(
        `El curso ${data.anioEscolar} ${data.division} — ${data.materia} ya existe en ese colegio y ciclo lectivo.`
      );
    }
    throw err;
  }
}

export async function agregarHorarioCurso(cursoId: string, input: unknown) {
  const data = horarioCursadaSchema.parse(input);
  return prisma.horarioCursada.create({
    data: {
      cursoId,
      diaSemana: data.diaSemana,
      horaInicio: data.horaInicio,
      horaFin: data.horaFin,
    },
  });
}

export async function eliminarHorarioCurso(horarioId: string) {
  return prisma.horarioCursada.delete({ where: { id: horarioId } });
}

export async function actualizarCurso(id: string, input: unknown) {
  const data = cursoSchema.parse(input);
  try {
    return await prisma.$transaction(async (tx) => {
      await tx.horarioCursada.deleteMany({ where: { cursoId: id } });
      return tx.curso.update({
        where: { id },
        data: {
          institucionId: data.institucionId,
          cicloLectivoId: data.cicloLectivoId,
          anioEscolar: data.anioEscolar,
          division: data.division,
          materia: data.materia,
          docenteId: data.docenteId ?? null,
          horarios:
            data.horarios.length > 0
              ? {
                  create: data.horarios.map((h) => ({
                    diaSemana: h.diaSemana,
                    horaInicio: h.horaInicio,
                    horaFin: h.horaFin,
                  })),
                }
              : undefined,
        },
        include: {
          institucion: true,
          cicloLectivo: true,
          docente: true,
          horarios: { orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }] },
        },
      });
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError(
        `Ya existe otro curso ${data.anioEscolar} ${data.division} — ${data.materia} en ese colegio y ciclo lectivo.`
      );
    }
    throw err;
  }
}

export async function eliminarCurso(id: string) {
  return prisma.curso.delete({ where: { id } });
}
