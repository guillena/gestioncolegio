import { prisma } from "@/lib/prisma";
import { calcularPromedioCuatrimestre } from "@/lib/domain/calificaciones";
import {
  deducirCuatrimestre,
  generarFechasCursada,
  toIsoDate,
} from "@/lib/domain/ciclo-lectivo";
import {
  calcularFilaInformeFinal,
  type FilaInformeFinalCalculada,
} from "@/lib/domain/informe-final";
import {
  cursoInformeMetaSchema,
  informeFinalAlumnoSchema,
} from "@/lib/validations/schemas";
import {
  assertAlumnoOwnership,
  assertCursoOwnership,
} from "@/lib/services/ownership";

export interface InformeFinalCurso {
  curso: {
    id: string;
    institucionNombre: string;
    cicloAnio: number;
    anioEscolar: string;
    division: string;
    materia: string;
    docenteNombre: string;
    preceptor: string;
    clasesEfectivasSugeridas: number;
    clasesEfectivas: number;
    clasesEfectivasManual: number | null;
  };
  filas: FilaInformeFinalCalculada[];
}

export async function obtenerInformeFinalCurso(
  usuarioId: string,
  cursoId: string
): Promise<InformeFinalCurso | null> {
  const curso = await prisma.curso.findFirst({
    where: { id: cursoId, institucion: { usuarioId } },
    include: {
      institucion: true,
      cicloLectivo: true,
      docente: true,
      horarios: true,
      alumnos: {
        where: { archivadoAt: null },
        orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
        include: {
          informeFinal: true,
        },
      },
      ausencias: {
        where: { tipo: "AUSENTE" }, // Solo cuentan las AUSENTE
      },
      diasSinClase: true,
      contenidos: {
        include: { calificaciones: true },
      },
    },
  });

  if (!curso) return null;

  const diasSemana = curso.horarios.map((h) => h.diaSemana);
  const fechasC1 = generarFechasCursada(curso.cicloLectivo, 1, diasSemana);
  const fechasC2 = generarFechasCursada(curso.cicloLectivo, 2, diasSemana);
  const fechasC1Set = new Set(fechasC1);
  const fechasC2Set = new Set(fechasC2);

  const sinClaseSet = new Set(curso.diasSinClase.map((d) => toIsoDate(d.fecha)));
  let diasSinClaseEnCursada = 0;
  for (const iso of sinClaseSet) {
    if (fechasC1Set.has(iso) || fechasC2Set.has(iso)) {
      diasSinClaseEnCursada++;
    }
  }

  const clasesEfectivasSugeridas = Math.max(
    0,
    fechasC1.length + fechasC2.length - diasSinClaseEnCursada
  );
  const clasesEfectivas = curso.clasesEfectivas ?? clasesEfectivasSugeridas;

  // Clasificar contenidos por cuatrimestre
  const contenidosC1 = curso.contenidos.filter(
    (c) => deducirCuatrimestre(c.fecha, curso.cicloLectivo) === 1
  );
  const contenidosC2 = curso.contenidos.filter(
    (c) => deducirCuatrimestre(c.fecha, curso.cicloLectivo) === 2
  );

  // Leer flag intenC1Continua vía SQL parametrizado para compatibilidad en caliente
  const continuaRows = await prisma.$queryRaw<
    { alumnoId: string; intenC1Continua: boolean }[]
  >`
    SELECT ifa."alumnoId", ifa."intenC1Continua"
    FROM "InformeFinalAlumno" ifa
    INNER JOIN "Alumno" a ON a."id" = ifa."alumnoId"
    WHERE a."cursoId" = ${cursoId}
  `;
  const continuaPorAlumno = new Map<string, boolean>(
    continuaRows.map((r) => [r.alumnoId, Boolean(r.intenC1Continua)])
  );

  const filas: FilaInformeFinalCalculada[] = curso.alumnos.map((al) => {
    const notasC1: number[] = [];
    for (const c of contenidosC1) {
      const cal = c.calificaciones.find((x) => x.alumnoId === al.id);
      if (cal) notasC1.push(cal.nota);
    }

    const notasC2: number[] = [];
    for (const c of contenidosC2) {
      const cal = c.calificaciones.find((x) => x.alumnoId === al.id);
      if (cal) notasC2.push(cal.nota);
    }

    const resC1 = calcularPromedioCuatrimestre(
      contenidosC1.length,
      notasC1,
      al.informeFinal?.califC1Manual ?? null
    );
    const resC2 = calcularPromedioCuatrimestre(
      contenidosC2.length,
      notasC2,
      al.informeFinal?.califC2Manual ?? null
    );

    // Contar únicamente AUSENTE por cuatrimestre (excluyendo días sin clase)
    let inasC1 = 0;
    let inasC2 = 0;
    for (const au of curso.ausencias) {
      if (au.alumnoId !== al.id) continue;
      const iso = toIsoDate(au.fecha);
      if (sinClaseSet.has(iso)) continue;
      const cuat =
        fechasC1Set.has(iso)
          ? 1
          : fechasC2Set.has(iso)
            ? 2
            : deducirCuatrimestre(iso, curso.cicloLectivo);
      if (cuat === 1) inasC1++;
      else if (cuat === 2) inasC2++;
    }

    return calcularFilaInformeFinal({
      alumnoId: al.id,
      documento: al.documento,
      apellido: al.apellido,
      nombre: al.nombre,
      cuatrim1: resC1.calificacion,
      cuatrim2: resC2.calificacion,
      inasC1,
      inasC2,
      clasesEfectivas,
      cierre: al.informeFinal
        ? {
            ...al.informeFinal,
            intenC1Continua: continuaPorAlumno.get(al.id) ?? false,
          }
        : null,
    });
  });

  return {
    curso: {
      id: curso.id,
      institucionNombre: curso.institucion.nombre,
      cicloAnio: curso.cicloLectivo.anio,
      anioEscolar: curso.anioEscolar,
      division: curso.division,
      materia: curso.materia,
      docenteNombre: curso.docente
        ? `${curso.docente.apellido} ${curso.docente.nombre}`
        : "",
      preceptor: curso.preceptor ?? "",
      clasesEfectivasSugeridas,
      clasesEfectivas,
      clasesEfectivasManual: curso.clasesEfectivas,
    },
    filas,
  };
}

export async function actualizarCursoInformeMeta(
  usuarioId: string,
  cursoId: string,
  input: unknown
) {
  const data = cursoInformeMetaSchema.parse(input);
  await assertCursoOwnership(cursoId, usuarioId);
  return prisma.curso.update({
    where: { id: cursoId },
    data: {
      preceptor: data.preceptor,
      clasesEfectivas: data.clasesEfectivas,
    },
  });
}

export async function guardarInformeFinalAlumno(usuarioId: string, input: unknown) {
  const data = informeFinalAlumnoSchema.parse(input);
  await assertAlumnoOwnership(data.alumnoId, usuarioId);

  const esCi = data.intenC1 === "CI";
  const intenNum = typeof data.intenC1 === "number" ? data.intenC1 : null;

  const saved = await prisma.informeFinalAlumno.upsert({
    where: { alumnoId: data.alumnoId },
    update: {
      intenC1: intenNum,
      califFinalManual: esCi ? null : data.califFinalManual,
      diciembre: data.diciembre,
      febrero: data.febrero,
      trayectoria: data.trayectoria,
      califDefManual: data.califDefManual,
      observaciones: data.observaciones,
    },
    create: {
      alumnoId: data.alumnoId,
      intenC1: intenNum,
      califFinalManual: esCi ? null : data.califFinalManual,
      diciembre: data.diciembre,
      febrero: data.febrero,
      trayectoria: data.trayectoria,
      califDefManual: data.califDefManual,
      observaciones: data.observaciones,
    },
  });

  await prisma.$executeRaw`
    UPDATE "InformeFinalAlumno"
    SET "intenC1Continua" = ${esCi}
    WHERE "alumnoId" = ${data.alumnoId}
  `;

  return saved;
}
