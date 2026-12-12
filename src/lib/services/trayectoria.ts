import { prisma } from "@/lib/prisma";
import { deducirCuatrimestre, toIsoDate } from "@/lib/domain/ciclo-lectivo";
import { aNumeroRomano } from "@/lib/domain/romanos";
import {
  construirTrayectoriaCuatrimestre,
  type AlumnoBuscadorTrayectoria,
  type ContenidoTrayectoriaInput,
  type TrayectoriaCuatrimestre,
} from "@/lib/domain/trayectoria";

export interface DatosBuscadorTrayectoria {
  alumnos: AlumnoBuscadorTrayectoria[];
  ciclos: { id: string; label: string; anio: number }[];
  instituciones: { id: string; label: string }[];
}

export async function listarDatosBuscadorTrayectoria(
  usuarioId: string
): Promise<DatosBuscadorTrayectoria> {
  const [alumnosDb, ciclosDb, institucionesDb] = await Promise.all([
    prisma.alumno.findMany({
      where: {
        archivadoAt: null,
        curso: {
          institucion: { usuarioId },
          cicloLectivo: { usuarioId },
        },
      },
      select: {
        id: true,
        apellido: true,
        nombre: true,
        documento: true,
        curso: {
          select: {
            id: true,
            anioEscolar: true,
            division: true,
            materia: true,
            cicloLectivo: { select: { id: true, anio: true } },
            institucion: { select: { id: true, nombre: true } },
          },
        },
      },
      orderBy: [
        { apellido: "asc" },
        { nombre: "asc" },
        { curso: { cicloLectivo: { anio: "desc" } } },
      ],
    }),
    prisma.cicloLectivo.findMany({
      where: { usuarioId },
      select: { id: true, anio: true },
      orderBy: { anio: "desc" },
    }),
    prisma.institucion.findMany({
      where: { usuarioId },
      select: { id: true, nombre: true },
      orderBy: { nombre: "asc" },
    }),
  ]);

  const alumnos: AlumnoBuscadorTrayectoria[] = alumnosDb.map((al) => ({
    alumnoId: al.id,
    apellido: al.apellido,
    nombre: al.nombre,
    documento: al.documento,
    cursoId: al.curso.id,
    cursoEtiqueta: `${al.curso.anioEscolar} ${al.curso.division} — ${al.curso.materia}`,
    cicloLectivoId: al.curso.cicloLectivo.id,
    cicloAnio: al.curso.cicloLectivo.anio,
    institucionId: al.curso.institucion.id,
    institucionNombre: al.curso.institucion.nombre,
  }));

  return {
    alumnos,
    ciclos: ciclosDb.map((c) => ({
      id: c.id,
      label: `Ciclo ${c.anio}`,
      anio: c.anio,
    })),
    instituciones: institucionesDb.map((i) => ({
      id: i.id,
      label: i.nombre,
    })),
  };
}

export interface TrayectoriaAlumnoDetalle {
  alumno: {
    id: string;
    apellido: string;
    nombre: string;
    documento: string | null;
    archivado: boolean;
  };
  curso: {
    id: string;
    anioEscolar: string;
    division: string;
    materia: string;
    etiqueta: string;
    cicloAnio: number;
    institucionNombre: string;
  };
  cuatrimestre1: TrayectoriaCuatrimestre;
  cuatrimestre2: TrayectoriaCuatrimestre;
}

export async function obtenerTrayectoriaAlumno(
  usuarioId: string,
  cursoId: string,
  alumnoId: string
): Promise<TrayectoriaAlumnoDetalle | null> {
  const alumnoDb = await prisma.alumno.findFirst({
    where: {
      id: alumnoId,
      cursoId,
      curso: {
        institucion: { usuarioId },
        cicloLectivo: { usuarioId },
      },
    },
    include: {
      informeFinal: true,
      calificaciones: {
        select: {
          contenidoId: true,
          nota: true,
        },
      },
      curso: {
        include: {
          institucion: { select: { id: true, nombre: true } },
          cicloLectivo: true,
          contenidos: {
            include: {
              unidad: { select: { numero: true } },
              tipoActividad: { select: { nombre: true } },
              nap: { select: { codigo: true } },
            },
            orderBy: [{ fecha: "asc" }, { createdAt: "asc" }],
          },
        },
      },
    },
  });

  if (!alumnoDb) return null;

  const notasPorContenido: Record<string, number | undefined> = {};
  for (const cal of alumnoDb.calificaciones) {
    notasPorContenido[cal.contenidoId] = cal.nota;
  }

  const contenidosC1: ContenidoTrayectoriaInput[] = [];
  const contenidosC2: ContenidoTrayectoriaInput[] = [];

  for (const cont of alumnoDb.curso.contenidos) {
    const fechaIso = toIsoDate(cont.fecha);
    const cuat = deducirCuatrimestre(fechaIso, alumnoDb.curso.cicloLectivo);
    const item: ContenidoTrayectoriaInput = {
      id: cont.id,
      nombre: cont.nombre,
      fechaIso,
      unidadRomano: aNumeroRomano(cont.unidad.numero),
      tipoActividadNombre: cont.tipoActividad.nombre,
      napCodigo: cont.nap.codigo,
    };
    if (cuat === 1) {
      contenidosC1.push(item);
    } else if (cuat === 2) {
      contenidosC2.push(item);
    }
  }

  const cuatrimestre1 = construirTrayectoriaCuatrimestre({
    contenidos: contenidosC1,
    notasPorContenido,
    calificacionManual: alumnoDb.informeFinal?.califC1Manual ?? null,
  });

  const cuatrimestre2 = construirTrayectoriaCuatrimestre({
    contenidos: contenidosC2,
    notasPorContenido,
    calificacionManual: alumnoDb.informeFinal?.califC2Manual ?? null,
  });

  return {
    alumno: {
      id: alumnoDb.id,
      apellido: alumnoDb.apellido,
      nombre: alumnoDb.nombre,
      documento: alumnoDb.documento,
      archivado: alumnoDb.archivadoAt !== null,
    },
    curso: {
      id: alumnoDb.curso.id,
      anioEscolar: alumnoDb.curso.anioEscolar,
      division: alumnoDb.curso.division,
      materia: alumnoDb.curso.materia,
      etiqueta: `${alumnoDb.curso.anioEscolar} ${alumnoDb.curso.division} — ${alumnoDb.curso.materia}`,
      cicloAnio: alumnoDb.curso.cicloLectivo.anio,
      institucionNombre: alumnoDb.curso.institucion.nombre,
    },
    cuatrimestre1,
    cuatrimestre2,
  };
}
