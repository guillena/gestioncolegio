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
  calificacionSchema,
  contenidoSchema,
  napSchema,
  tipoActividadSchema,
} from "@/lib/validations/schemas";
import { DomainConflictError } from "@/lib/services/institutions-and-cycles";

export async function listarTiposActividad() {
  return prisma.tipoActividad.findMany({
    orderBy: { nombre: "asc" },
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

export async function agregarSiguienteUnidadCurso(cursoId: string) {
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

export async function crearNapCurso(input: unknown) {
  const data = napSchema.parse(input);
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

export async function crearContenido(input: unknown) {
  const data = contenidoSchema.parse(input);
  return prisma.contenido.create({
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
}

export async function eliminarContenido(id: string) {
  return prisma.contenido.delete({ where: { id } });
}

export async function registrarCalificacion(input: unknown) {
  const data = calificacionSchema.parse(input);
  return prisma.calificacion.upsert({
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
}

export async function eliminarCalificacion(alumnoId: string, contenidoId: string) {
  return prisma.calificacion.deleteMany({
    where: { alumnoId, contenidoId },
  });
}

export interface ContenidoGrilla {
  id: string;
  nombre: string;
  fechaIso: string;
  cuatrimestre: CuatrimestreDeducido;
  unidadNumero: number;
  unidadRomano: string;
  tipoActividadNombre: string;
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
  cursoId: string
): Promise<GrillaCalificacionesCurso | null> {
  const curso = await prisma.curso.findUnique({
    where: { id: cursoId },
    include: {
      cicloLectivo: true,
      alumnos: { orderBy: [{ apellido: "asc" }, { nombre: "asc" }] },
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
      unidadNumero: c.unidad.numero,
      unidadRomano: aNumeroRomano(c.unidad.numero),
      tipoActividadNombre: c.tipoActividad.nombre,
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
      resumenC1: calcularPromedioCuatrimestre(contenidosC1.length, notasC1),
      resumenC2: calcularPromedioCuatrimestre(contenidosC2.length, notasC2),
    };
  });

  return {
    contenidosC1,
    contenidosC2,
    contenidosFuera,
    alumnos,
  };
}
