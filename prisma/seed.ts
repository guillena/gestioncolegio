import { PrismaClient, TipoAusencia } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

function utcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

async function main() {
  // 0. Usuario administrador por defecto
  const adminLogin = (process.env.ADMIN_USERNAME?.trim() || "admin").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "AlegriA687";
  const adminHash = await hashPassword(adminPassword);

  const adminUser = await prisma.usuario.upsert({
    where: { login: adminLogin },
    update: { passwordHash: adminHash },
    create: {
      nombre: "Administrador",
      login: adminLogin,
      passwordHash: adminHash,
    },
  });

  // 1. Tipos de actividad base (únicos)
  const tiposBase = [
    "Actividad de clase",
    "TP individual",
    "TP Grupal",
    "Lección",
    "Evaluación",
    "Otros",
  ];
  const tiposMap: Record<string, string> = {};
  for (const nombre of tiposBase) {
    const t = await prisma.tipoActividad.upsert({
      where: { nombre },
      update: {},
      create: { nombre },
    });
    tiposMap[nombre] = t.id;
  }

  // 2. Colegios / Instituciones
  const ees12 = await prisma.institucion.upsert({
    where: { usuarioId_nombre: { usuarioId: adminUser.id, nombre: "EES N.º 12" } },
    update: {},
    create: { usuarioId: adminUser.id, nombre: "EES N.º 12" },
  });

  await prisma.institucion.upsert({
    where: {
      usuarioId_nombre: { usuarioId: adminUser.id, nombre: "Instituto San Martín" },
    },
    update: {},
    create: { usuarioId: adminUser.id, nombre: "Instituto San Martín" },
  });

  // 3. Ciclo Lectivo 2026 con C1 y C2
  const ciclo2026 = await prisma.cicloLectivo.upsert({
    where: { usuarioId_anio: { usuarioId: adminUser.id, anio: 2026 } },
    update: {
      c1Inicio: utcDate("2026-03-01"),
      c1Fin: utcDate("2026-07-01"),
      c2Inicio: utcDate("2026-08-01"),
      c2Fin: utcDate("2026-12-01"),
    },
    create: {
      usuarioId: adminUser.id,
      anio: 2026,
      c1Inicio: utcDate("2026-03-01"),
      c1Fin: utcDate("2026-07-01"),
      c2Inicio: utcDate("2026-08-01"),
      c2Fin: utcDate("2026-12-01"),
    },
  });

  // 4. Docente
  const docente = await prisma.docente.upsert({
    where: {
      usuarioId_email: {
        usuarioId: adminUser.id,
        email: "laura.martinez@colegio.edu.ar",
      },
    },
    update: { apellido: "Martínez", nombre: "Laura" },
    create: {
      usuarioId: adminUser.id,
      apellido: "Martínez",
      nombre: "Laura",
      email: "laura.martinez@colegio.edu.ar",
    },
  });

  // 5. Curso: 2do 2da — Geografía en EES N.º 12 (Ciclo 2026)
  const curso = await prisma.curso.upsert({
    where: {
      institucionId_cicloLectivoId_anioEscolar_division_materia: {
        institucionId: ees12.id,
        cicloLectivoId: ciclo2026.id,
        anioEscolar: "2do",
        division: "2da",
        materia: "Geografía",
      },
    },
    update: { docenteId: docente.id, preceptor: "Edith G." },
    create: {
      institucionId: ees12.id,
      cicloLectivoId: ciclo2026.id,
      anioEscolar: "2do",
      division: "2da",
      materia: "Geografía",
      docenteId: docente.id,
      preceptor: "Edith G.",
      notas:
        "<h2>Recordatorios del curso</h2><ul><li><p>Traer mapas mudos de América para la próxima clase.</p></li></ul><ul data-type=\"taskList\"><li data-type=\"taskItem\" data-checked=\"false\"><label><input type=\"checkbox\"><span></span></label><div><p>Revisar carpetas antes del cierre de C1</p></div></li></ul>",
      notasUpdatedAt: new Date(),
    },
  });

  // Horario: Martes 15:15 a 17:15
  const existingHorarios = await prisma.horarioCursada.findMany({
    where: { cursoId: curso.id },
  });
  if (existingHorarios.length === 0) {
    await prisma.horarioCursada.create({
      data: {
        cursoId: curso.id,
        diaSemana: 2, // Martes
        horaInicio: "15:15",
        horaFin: "17:15",
      },
    });
  }

  // Unidades I, II, III, IV
  const unidadesMap: Record<number, string> = {};
  for (const numero of [1, 2, 3, 4]) {
    const u = await prisma.unidad.upsert({
      where: { cursoId_numero: { cursoId: curso.id, numero } },
      update: {},
      create: { cursoId: curso.id, numero },
    });
    unidadesMap[numero] = u.id;
  }

  // NAPs del curso
  const nap1 = await prisma.nap.upsert({
    where: { cursoId_codigo: { cursoId: curso.id, codigo: "NAP 1" } },
    update: { descripcion: "Analizar la organización espacial y los ambientes de América" },
    create: {
      cursoId: curso.id,
      codigo: "NAP 1",
      descripcion: "Analizar la organización espacial y los ambientes de América",
    },
  });

  const nap2 = await prisma.nap.upsert({
    where: { cursoId_codigo: { cursoId: curso.id, codigo: "NAP 2" } },
    update: { descripcion: "Interpretar procesos demográficos y urbanos contemporáneos" },
    create: {
      cursoId: curso.id,
      codigo: "NAP 2",
      descripcion: "Interpretar procesos demográficos y urbanos contemporáneos",
    },
  });

  // Alumnos
  const existingAlumnos = await prisma.alumno.findMany({ where: { cursoId: curso.id } });
  const ensureAlumno = async (apellido: string, nombre: string, documento: string) => {
    const found = existingAlumnos.find(
      (a) => a.apellido === apellido && a.nombre === nombre
    );
    if (found) {
      if (found.archivadoAt !== null) {
        return prisma.alumno.update({
          where: { id: found.id },
          data: { archivadoAt: null },
        });
      }
      return found;
    }
    return prisma.alumno.create({
      data: { cursoId: curso.id, apellido, nombre, documento, archivadoAt: null },
    });
  };

  const juan = await ensureAlumno("Pérez", "Juan", "48123456");
  const maria = await ensureAlumno("Gómez", "María", "48654321");
  const lucas = await ensureAlumno("Rodríguez", "Lucas", "48999111");

  // Ausencias de ejemplo en Martes de Marzo 2026 (2026-03-03 y 2026-03-10 son martes)
  await prisma.ausencia.upsert({
    where: { alumnoId_fecha: { alumnoId: juan.id, fecha: utcDate("2026-03-03") } },
    update: { tipo: TipoAusencia.AUSENTE },
    create: {
      alumnoId: juan.id,
      cursoId: curso.id,
      fecha: utcDate("2026-03-03"),
      tipo: TipoAusencia.AUSENTE,
    },
  });

  await prisma.ausencia.upsert({
    where: { alumnoId_fecha: { alumnoId: maria.id, fecha: utcDate("2026-03-10") } },
    update: { tipo: TipoAusencia.TARDE },
    create: {
      alumnoId: maria.id,
      cursoId: curso.id,
      fecha: utcDate("2026-03-10"),
      tipo: TipoAusencia.TARDE,
    },
  });

  // Contenidos de ejemplo (2 en C1, 1 en C2)
  const ensureContenido = async (
    nombre: string,
    fechaIso: string,
    unidadNum: number,
    tipoNombre: string,
    napId: string
  ) => {
    const found = await prisma.contenido.findFirst({
      where: { cursoId: curso.id, nombre },
    });
    if (found) return found;
    return prisma.contenido.create({
      data: {
        cursoId: curso.id,
        nombre,
        fecha: utcDate(fechaIso),
        unidadId: unidadesMap[unidadNum],
        tipoActividadId: tiposMap[tipoNombre],
        napId,
      },
    });
  };

  const c1a = await ensureContenido(
    "Relieve y climas de América",
    "2026-04-07",
    1,
    "TP individual",
    nap1.id
  );
  const c1b = await ensureContenido(
    "Cuencas hidrográficas",
    "2026-05-19",
    1,
    "Evaluación",
    nap1.id
  );
  const c2a = await ensureContenido(
    "Urbanización y migraciones",
    "2026-09-08",
    2,
    "Lección",
    nap2.id
  );

  // Calificaciones en cuartos de punto (.00, .25, .50, .75):
  // - María en C1: 6.00 y 7.00 -> Calificación C1 = 6 (TEP), Promedio = 6.50; en C2: 8.75 -> Calificación C2 = 8.75 (TEA)
  // - Juan en C1: 6.25 y 6.50 -> Calificación C1 = 6.25 (TEP), Promedio = 6.38
  // - Lucas en C1: solo 6.50 en c1a (falta c1b = 0) -> Calificación C1 = 0 (TED), Promedio = 3.25
  const notas = [
    { alumnoId: maria.id, contenidoId: c1a.id, nota: 6.0 },
    { alumnoId: maria.id, contenidoId: c1b.id, nota: 7.0 },
    { alumnoId: maria.id, contenidoId: c2a.id, nota: 8.75 },
    { alumnoId: juan.id, contenidoId: c1a.id, nota: 6.25 },
    { alumnoId: juan.id, contenidoId: c1b.id, nota: 6.5 },
    { alumnoId: lucas.id, contenidoId: c1a.id, nota: 6.5 },
  ];

  for (const n of notas) {
    await prisma.calificacion.upsert({
      where: {
        alumnoId_contenidoId: { alumnoId: n.alumnoId, contenidoId: n.contenidoId },
      },
      update: { nota: n.nota },
      create: n,
    });
  }

  await prisma.informeFinalAlumno.updateMany({
    where: { alumnoId: { in: [maria.id, juan.id, lucas.id] } },
    data: { califC1Manual: null, califC2Manual: null },
  });

  console.log("Seed ejecutado correctamente.");
}

main()
  .catch((e) => {
    console.error("Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
