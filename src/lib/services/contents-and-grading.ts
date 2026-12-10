import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  calcularPromedioCuatrimestre,
  type ResumenCuatrimestreAlumno,
} from "@/lib/domain/calificaciones";
import {
  deducirCuatrimestre,
  parseUtcDate,
  toIsoDate,
  type CuatrimestreDeducido,
} from "@/lib/domain/ciclo-lectivo";
import { aNumeroRomano } from "@/lib/domain/romanos";
import {
  calificacionCuatrimestreManualSchema,
  calificacionSchema,
  contenidoSchema,
  napSchema,
  tipoActividadSchema,
} from "@/lib/validations/schemas";
import { DomainConflictError } from "@/lib/services/institutions-and-cycles";
import {
  assertAlumnoOwnership,
  assertContenidoOwnership,
  assertCursoOwnership,
} from "@/lib/services/ownership";

export const TIPOS_ACTIVIDAD_POR_DEFECTO = [
  "Actividad de clase",
  "TP individual",
  "TP Grupal",
  "Lección",
  "Evaluación",
  "Otros",
] as const;

function buildClearManualCuatrimestreData(
  cuatrimestre: CuatrimestreDeducido
): Prisma.InformeFinalAlumnoUpdateManyMutationInput | null {
  if (cuatrimestre === 1) return { califC1Manual: null };
  if (cuatrimestre === 2) return { califC2Manual: null };
  return null;
}

export async function listarTiposActividad() {
  let existentes = await prisma.tipoActividad.findMany();
  const nombresExistentesLower = new Set(
    existentes.map((t) => t.nombre.trim().toLowerCase())
  );
  const faltantes = TIPOS_ACTIVIDAD_POR_DEFECTO.filter(
    (nombre) => !nombresExistentesLower.has(nombre.toLowerCase())
  );

  if (faltantes.length > 0) {
    await prisma.tipoActividad.createMany({
      data: faltantes.map((nombre) => ({ nombre })),
      skipDuplicates: true,
    });
    existentes = await prisma.tipoActividad.findMany();
  }

  const ordenDefecto = new Map<string, number>(
    TIPOS_ACTIVIDAD_POR_DEFECTO.map((nombre, idx) => [nombre.toLowerCase(), idx])
  );

  return [...existentes].sort((a, b) => {
    const idxA = ordenDefecto.get(a.nombre.trim().toLowerCase());
    const idxB = ordenDefecto.get(b.nombre.trim().toLowerCase());
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA !== undefined) return -1;
    if (idxB !== undefined) return 1;
    return a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" });
  });
}

export async function crearTipoActividad(input: unknown) {
  const data = tipoActividadSchema.parse(input);
  const existente = await prisma.tipoActividad.findFirst({
    where: {
      nombre: { equals: data.nombre, mode: "insensitive" },
    },
  });
  if (existente) {
    throw new DomainConflictError(
      `El tipo de actividad "${data.nombre}" ya existe.`
    );
  }
  return prisma.tipoActividad.create({ data: { nombre: data.nombre } });
}

export async function agregarSiguienteUnidadCurso(usuarioId: string, cursoId: string) {
  await assertCursoOwnership(cursoId, usuarioId);
  const ultima = await prisma.unidad.findFirst({
    where: { cursoId },
    orderBy: { numero: "desc" },
  });
  const siguienteNumero = (ultima?.numero ?? 0) + 1;
  const unidad = await prisma.unidad.create({
    data: { cursoId, numero: siguienteNumero },
  });
  return {
    ...unidad,
    romano: aNumeroRomano(unidad.numero),
  };
}

export async function crearNapCurso(usuarioId: string, input: unknown) {
  const data = napSchema.parse(input);
  await assertCursoOwnership(data.cursoId, usuarioId);
  try {
    return await prisma.nap.create({ data });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new DomainConflictError(
        `Ya existe un NAP con el código "${data.codigo}" en este curso.`
      );
    }
    throw err;
  }
}

export async function crearContenido(usuarioId: string, input: unknown) {
  const data = contenidoSchema.parse(input);
  await assertCursoOwnership(data.cursoId, usuarioId);

  const curso = await prisma.curso.findUnique({
    where: { id: data.cursoId },
    select: { cicloLectivo: true },
  });
  const cuat = curso ? deducirCuatrimestre(data.fecha, curso.cicloLectivo) : null;
  const clearData = buildClearManualCuatrimestreData(cuat);

  return prisma.$transaction(async (tx) => {
    const creado = await tx.contenido.create({
      data: {
        cursoId: data.cursoId,
        nombre: data.nombre,
        fecha: parseUtcDate(data.fecha),
        unidadId: data.unidadId,
        tipoActividadId: data.tipoActividadId,
        napId: data.napId,
      },
      include: {
        unidad: true,
        tipoActividad: true,
        nap: true,
      },
    });

    if (clearData) {
      await tx.informeFinalAlumno.updateMany({
        where: { alumno: { cursoId: data.cursoId } },
        data: clearData,
      });
    }

    return creado;
  });
}

export async function actualizarContenido(
  usuarioId: string,
  id: string,
  input: unknown
) {
  const data = contenidoSchema.parse(input);
  await assertContenidoOwnership(id, usuarioId);
  await assertCursoOwnership(data.cursoId, usuarioId);

  const [existente, unidad, nap] = await Promise.all([
    prisma.contenido.findUnique({
      where: { id },
      select: {
        cursoId: true,
        fecha: true,
        curso: { select: { cicloLectivo: true } },
      },
    }),
    prisma.unidad.findFirst({
      where: { id: data.unidadId, cursoId: data.cursoId },
      select: { id: true },
    }),
    prisma.nap.findFirst({
      where: { id: data.napId, cursoId: data.cursoId },
      select: { id: true },
    }),
  ]);

  if (!existente || existente.cursoId !== data.cursoId || !unidad || !nap) {
    throw new DomainConflictError(
      "La unidad o el NAP seleccionado no pertenece al curso del contenido."
    );
  }

  const cuatAnterior = deducirCuatrimestre(
    existente.fecha,
    existente.curso.cicloLectivo
  );
  const cuatNuevo = deducirCuatrimestre(data.fecha, existente.curso.cicloLectivo);

  return prisma.$transaction(async (tx) => {
    const actualizado = await tx.contenido.update({
      where: { id },
      data: {
        nombre: data.nombre,
        fecha: parseUtcDate(data.fecha),
        unidadId: data.unidadId,
        tipoActividadId: data.tipoActividadId,
        napId: data.napId,
      },
      include: {
        unidad: true,
        tipoActividad: true,
        nap: true,
      },
    });

    if (cuatAnterior !== cuatNuevo) {
      const clearAnterior = buildClearManualCuatrimestreData(cuatAnterior);
      const clearNuevo = buildClearManualCuatrimestreData(cuatNuevo);
      if (clearAnterior) {
        await tx.informeFinalAlumno.updateMany({
          where: { alumno: { cursoId: data.cursoId } },
          data: clearAnterior,
        });
      }
      if (clearNuevo) {
        await tx.informeFinalAlumno.updateMany({
          where: { alumno: { cursoId: data.cursoId } },
          data: clearNuevo,
        });
      }
    }

    return actualizado;
  });
}

export async function eliminarContenido(usuarioId: string, id: string) {
  await assertContenidoOwnership(id, usuarioId);
  const existente = await prisma.contenido.findUnique({
    where: { id },
    select: {
      cursoId: true,
      fecha: true,
      curso: { select: { cicloLectivo: true } },
    },
  });

  return prisma.$transaction(async (tx) => {
    const eliminado = await tx.contenido.delete({ where: { id } });
    if (existente) {
      const cuat = deducirCuatrimestre(
        existente.fecha,
        existente.curso.cicloLectivo
      );
      const clearData = buildClearManualCuatrimestreData(cuat);
      if (clearData) {
        await tx.informeFinalAlumno.updateMany({
          where: { alumno: { cursoId: existente.cursoId } },
          data: clearData,
        });
      }
    }
    return eliminado;
  });
}

export async function registrarCalificacion(usuarioId: string, input: unknown) {
  const data = calificacionSchema.parse(input);
  await assertAlumnoOwnership(data.alumnoId, usuarioId);
  await assertContenidoOwnership(data.contenidoId, usuarioId);

  const contenido = await prisma.contenido.findUnique({
    where: { id: data.contenidoId },
    select: {
      fecha: true,
      curso: { select: { cicloLectivo: true } },
    },
  });
  const cuat = contenido
    ? deducirCuatrimestre(contenido.fecha, contenido.curso.cicloLectivo)
    : null;
  const clearData = buildClearManualCuatrimestreData(cuat);

  return prisma.$transaction(async (tx) => {
    const calif = await tx.calificacion.upsert({
      where: {
        alumnoId_contenidoId: {
          alumnoId: data.alumnoId,
          contenidoId: data.contenidoId,
        },
      },
      update: { nota: data.nota },
      create: {
        alumnoId: data.alumnoId,
        contenidoId: data.contenidoId,
        nota: data.nota,
      },
    });

    if (clearData) {
      await tx.informeFinalAlumno.updateMany({
        where: { alumnoId: data.alumnoId },
        data: clearData,
      });
    }

    return calif;
  });
}

export async function eliminarCalificacion(
  usuarioId: string,
  alumnoId: string,
  contenidoId: string
) {
  await assertAlumnoOwnership(alumnoId, usuarioId);
  await assertContenidoOwnership(contenidoId, usuarioId);

  const contenido = await prisma.contenido.findUnique({
    where: { id: contenidoId },
    select: {
      fecha: true,
      curso: { select: { cicloLectivo: true } },
    },
  });
  const cuat = contenido
    ? deducirCuatrimestre(contenido.fecha, contenido.curso.cicloLectivo)
    : null;
  const clearData = buildClearManualCuatrimestreData(cuat);

  return prisma.$transaction(async (tx) => {
    const res = await tx.calificacion.deleteMany({
      where: { alumnoId, contenidoId },
    });

    if (clearData) {
      await tx.informeFinalAlumno.updateMany({
        where: { alumnoId },
        data: clearData,
      });
    }

    return res;
  });
}

export async function guardarCalificacionCuatrimestreManual(
  usuarioId: string,
  input: unknown
) {
  const data = calificacionCuatrimestreManualSchema.parse(input);
  await assertAlumnoOwnership(data.alumnoId, usuarioId);

  const patch =
    data.cuatrimestre === 1
      ? { califC1Manual: data.nota }
      : { califC2Manual: data.nota };

  return prisma.informeFinalAlumno.upsert({
    where: { alumnoId: data.alumnoId },
    update: patch,
    create: {
      alumnoId: data.alumnoId,
      ...patch,
    },
  });
}

export interface ContenidoGrilla {
  id: string;
  nombre: string;
  fechaIso: string;
  cuatrimestre: CuatrimestreDeducido;
  unidadId: string;
  unidadNumero: number;
  unidadRomano: string;
  tipoActividadId: string;
  tipoActividadNombre: string;
  napId: string;
  napCodigo: string;
  napDescripcion: string;
}

export interface FilaCalificacionesAlumno {
  alumnoId: string;
  apellido: string;
  nombre: string;
  notasPorContenido: Record<string, number>;
  resumenC1: ResumenCuatrimestreAlumno;
  resumenC2: ResumenCuatrimestreAlumno;
}

export interface GrillaCalificacionesCurso {
  contenidosC1: ContenidoGrilla[];
  contenidosC2: ContenidoGrilla[];
  contenidosFuera: ContenidoGrilla[];
  alumnos: FilaCalificacionesAlumno[];
}

export async function obtenerGrillaCalificaciones(
  usuarioId: string,
  cursoId: string
): Promise<GrillaCalificacionesCurso | null> {
  const curso = await prisma.curso.findFirst({
    where: { id: cursoId, institucion: { usuarioId } },
    include: {
      cicloLectivo: true,
      alumnos: {
        where: { archivadoAt: null },
        orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
        include: {
          informeFinal: true,
        },
      },
      contenidos: {
        orderBy: [{ fecha: "asc" }, { createdAt: "asc" }],
        include: {
          unidad: true,
          tipoActividad: true,
          nap: true,
          calificaciones: true,
        },
      },
    },
  });

  if (!curso) return null;

  const contenidosGrilla: ContenidoGrilla[] = curso.contenidos.map((c) => {
    const fechaIso = toIsoDate(c.fecha);
    return {
      id: c.id,
      nombre: c.nombre,
      fechaIso,
      cuatrimestre: deducirCuatrimestre(fechaIso, curso.cicloLectivo),
      unidadId: c.unidadId,
      unidadNumero: c.unidad.numero,
      unidadRomano: aNumeroRomano(c.unidad.numero),
      tipoActividadId: c.tipoActividadId,
      tipoActividadNombre: c.tipoActividad.nombre,
      napId: c.napId,
      napCodigo: c.nap.codigo,
      napDescripcion: c.nap.descripcion,
    };
  });

  const contenidosC1 = contenidosGrilla.filter((c) => c.cuatrimestre === 1);
  const contenidosC2 = contenidosGrilla.filter((c) => c.cuatrimestre === 2);
  const contenidosFuera = contenidosGrilla.filter((c) => c.cuatrimestre === null);

  const califsPorContenido = new Map<string, Map<string, number>>();
  for (const c of curso.contenidos) {
    const mapa = new Map<string, number>();
    for (const cal of c.calificaciones) {
      mapa.set(cal.alumnoId, cal.nota);
    }
    califsPorContenido.set(c.id, mapa);
  }

  const alumnos: FilaCalificacionesAlumno[] = curso.alumnos.map((al) => {
    const notasPorContenido: Record<string, number> = {};
    const notasC1: number[] = [];
    const notasC2: number[] = [];

    for (const c of contenidosGrilla) {
      const nota = califsPorContenido.get(c.id)?.get(al.id);
      if (nota !== undefined) {
        notasPorContenido[c.id] = nota;
        if (c.cuatrimestre === 1) notasC1.push(nota);
        else if (c.cuatrimestre === 2) notasC2.push(nota);
      }
    }

    return {
      alumnoId: al.id,
      apellido: al.apellido,
      nombre: al.nombre,
      notasPorContenido,
      resumenC1: calcularPromedioCuatrimestre(
        contenidosC1.length,
        notasC1,
        al.informeFinal?.califC1Manual ?? null
      ),
      resumenC2: calcularPromedioCuatrimestre(
        contenidosC2.length,
        notasC2,
        al.informeFinal?.califC2Manual ?? null
      ),
    };
  });

  return {
    contenidosC1,
    contenidosC2,
    contenidosFuera,
    alumnos,
  };
}
