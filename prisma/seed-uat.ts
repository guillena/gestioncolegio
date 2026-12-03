import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function utcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

interface AlumnoSeed {
  apellido: string;
  nombre: string;
  documento: string | null;
}

const ALUMNOS_3RO_1RA: AlumnoSeed[] = [
  { apellido: "Abrego", nombre: "Nahiara Maylén", documento: "52194420" },
  { apellido: "Battaglia", nombre: "Lorenzo Lionel", documento: "51433228" },
  { apellido: "Benito", nombre: "Franco Valentino", documento: "51169422" },
  { apellido: "Bertolotti", nombre: "Mateo Gabriel", documento: "51183381" },
  { apellido: "Calderón", nombre: "Ian Matías", documento: "52198374" },
  { apellido: "Cantero", nombre: "Araceli Aylín", documento: "51493795" },
  { apellido: "Capella", nombre: "Lorenzo", documento: "51432288" },
  { apellido: "Correa", nombre: "Renzo Francesco", documento: "52414117" },
  { apellido: "D'Amico", nombre: "Stefano", documento: "51586976" },
  { apellido: "Díaz Lleonart", nombre: "Guadalupe", documento: "51269087" },
  { apellido: "Duvois", nombre: "Nehuén Antu", documento: "52114534" },
  { apellido: "Echaniz", nombre: "Alma Lucía", documento: "52417113" },
  { apellido: "Ferreri", nombre: "Benjamín Alhue", documento: "52586263" },
  { apellido: "Gil", nombre: "Matheo Benjamín", documento: "51264239" },
  { apellido: "Juárez", nombre: "Simón Francisco", documento: "52458970" },
  { apellido: "Kozu", nombre: "Iván Agustín", documento: "52095831" },
  { apellido: "Krum", nombre: "Ignacio", documento: "51397680" },
  { apellido: "Lafuente Vivas", nombre: "Jano Ezequiel", documento: "52140076" },
  { apellido: "Martínez", nombre: "Facundo Emiliano", documento: "51508199" },
  { apellido: "Nardi", nombre: "Martín", documento: "51337881" },
  { apellido: "Nonini Izquierdo", nombre: "Ciro", documento: "52139784" },
  { apellido: "Orellana", nombre: "Ayelén Micaela", documento: "52015030" },
  { apellido: "Pautasso Molina", nombre: "Tiziano", documento: "52603819" },
  { apellido: "Pineda", nombre: "Liam Gael", documento: "51409125" },
  { apellido: "Prada", nombre: "Ian Agustín", documento: "52452950" },
  { apellido: "Salas Rojas", nombre: "Josué Adrián", documento: "52094321" },
  { apellido: "Schiariti", nombre: "Tiziano Thomas", documento: "51565589" },
  { apellido: "Vera", nombre: "Bruno Bautista", documento: "52413137" },
  { apellido: "Villagra Agüero", nombre: "Melany Monserrat", documento: "51272424" },
  { apellido: "Greco", nombre: "Sebastián", documento: "51359699" },
  { apellido: "Reimen", nombre: "Matteo Gabriel", documento: null },
];

async function main() {
  const adminLogin = (process.env.ADMIN_USERNAME?.trim() || "admin").toLowerCase();
  const adminUser = await prisma.usuario.findUniqueOrThrow({
    where: { login: adminLogin },
  });

  // 1. Institución: EEST Nº 8
  const institucion = await prisma.institucion.upsert({
    where: {
      usuarioId_nombre: { usuarioId: adminUser.id, nombre: "EEST Nº 8" },
    },
    update: {},
    create: { usuarioId: adminUser.id, nombre: "EEST Nº 8" },
  });

  // 2. Ciclo Lectivo 2026 (mismas fechas que seed.ts)
  const ciclo2026 = await prisma.cicloLectivo.upsert({
    where: { usuarioId_anio: { usuarioId: adminUser.id, anio: 2026 } },
    update: {},
    create: {
      usuarioId: adminUser.id,
      anio: 2026,
      c1Inicio: utcDate("2026-03-01"),
      c1Fin: utcDate("2026-07-01"),
      c2Inicio: utcDate("2026-08-01"),
      c2Fin: utcDate("2026-12-01"),
    },
  });

  // 3. Docente: Natalia Felicetti
  let docente = await prisma.docente.findFirst({
    where: { usuarioId: adminUser.id, apellido: "Felicetti", nombre: "Natalia" },
  });
  if (!docente) {
    docente = await prisma.docente.create({
      data: {
        usuarioId: adminUser.id,
        apellido: "Felicetti",
        nombre: "Natalia",
      },
    });
  }

  // 4. Curso: 3° 1° — Geografía III en EEST Nº 8 (Ciclo 2026)
  const curso = await prisma.curso.upsert({
    where: {
      institucionId_cicloLectivoId_anioEscolar_division_materia: {
        institucionId: institucion.id,
        cicloLectivoId: ciclo2026.id,
        anioEscolar: "3°",
        division: "1°",
        materia: "Geografía III",
      },
    },
    update: {
      docenteId: docente.id,
      preceptor: "Edith G.",
    },
    create: {
      institucionId: institucion.id,
      cicloLectivoId: ciclo2026.id,
      anioEscolar: "3°",
      division: "1°",
      materia: "Geografía III",
      docenteId: docente.id,
      preceptor: "Edith G.",
    },
  });

  // 5. Horario de cursada: Martes de 10:00 a 11:00
  const existingHorario = await prisma.horarioCursada.findFirst({
    where: {
      cursoId: curso.id,
      diaSemana: 2,
      horaInicio: "10:00",
      horaFin: "11:00",
    },
  });
  if (!existingHorario) {
    await prisma.horarioCursada.create({
      data: {
        cursoId: curso.id,
        diaSemana: 2, // Martes
        horaInicio: "10:00",
        horaFin: "11:00",
      },
    });
  }

  // 6. Alumnos (idempotente por documento o apellido+nombre dentro del curso)
  const existingAlumnos = await prisma.alumno.findMany({
    where: { cursoId: curso.id },
  });

  let creados = 0;
  let existentes = 0;

  for (const alumno of ALUMNOS_3RO_1RA) {
    const found = existingAlumnos.find((a) =>
      alumno.documento
        ? a.documento === alumno.documento ||
          (a.apellido === alumno.apellido && a.nombre === alumno.nombre)
        : a.apellido === alumno.apellido && a.nombre === alumno.nombre
    );

    if (found) {
      existentes++;
      continue;
    }

    await prisma.alumno.create({
      data: {
        cursoId: curso.id,
        apellido: alumno.apellido,
        nombre: alumno.nombre,
        documento: alumno.documento,
      },
    });
    creados++;
  }

  console.log(
    `Seed UAT ejecutado correctamente: ${institucion.nombre} | Ciclo ${ciclo2026.anio} | ${curso.anioEscolar} ${curso.division} - ${curso.materia} | Alumnos creados: ${creados}, ya existentes: ${existentes} (total: ${ALUMNOS_3RO_1RA.length}).`
  );
}

main()
  .catch((e) => {
    console.error("Error en seed UAT:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
