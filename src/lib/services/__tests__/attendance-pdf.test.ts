import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import {
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
} from "@/lib/services/institutions-and-cycles";
import {
  crearAlumno,
  guardarDiaSinClase,
  obtenerGrillaAusencias,
  registrarAusencia,
} from "@/lib/services/attendance-tracking";
import { archivarAlumno } from "@/lib/services/students";
import {
  MAX_FECHAS_POR_TABLA,
  generarPdfAsistenciasCurso,
} from "@/lib/services/attendance-pdf";

const suffix = `apdf-${Date.now()}`;
let usuarioId = "";
let otroUsuarioId = "";

function countPdfPages(buffer: Buffer): number {
  const raw = buffer.toString("latin1");
  const matches = raw.match(/\/Type\s*\/Page\b/g);
  return matches ? matches.length : 0;
}

beforeAll(async () => {
  const [u1, u2] = await Promise.all([
    prisma.usuario.create({
      data: {
        nombre: "Docente PDF Asistencias",
        login: `doc_pdf_${suffix}`,
        passwordHash: await hashPassword("TestPass123"),
      },
    }),
    prisma.usuario.create({
      data: {
        nombre: "Otro Docente",
        login: `otro_pdf_${suffix}`,
        passwordHash: await hashPassword("TestPass123"),
      },
    }),
  ]);
  usuarioId = u1.id;
  otroUsuarioId = u2.id;
});

afterAll(async () => {
  for (const uid of [usuarioId, otroUsuarioId]) {
    if (uid) {
      await prisma.curso.deleteMany({ where: { institucion: { usuarioId: uid } } });
      await prisma.usuario.deleteMany({ where: { id: uid } });
    }
  }
});

describe("Servicio attendance-pdf (generarPdfAsistenciasCurso)", () => {
  it("genera PDF A4 apaisado con C1+C2 por defecto, filtra por cuatrimestre, excluye archivados y aísla por usuario", async () => {
    const inst = await crearInstitucion(usuarioId, {
      nombre: `EES PDF ${suffix}`,
    });
    const anio = 2091;
    const ciclo = await crearCicloLectivo(usuarioId, {
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-07-01`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-12-01`,
    });

    const curso = await crearCurso(usuarioId, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "3ro",
      division: "1ra",
      materia: "Historia",
      horarios: [{ diaSemana: 2, horaInicio: "13:00", horaFin: "15:00" }],
    });

    const alActivo = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Acosta",
      nombre: "Valentina",
      documento: "51000111",
    });
    const alArchivado = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Zeballos",
      nombre: "Inactivo",
      documento: "51000222",
    });
    await archivarAlumno(usuarioId, alArchivado.id);

    const grillaC1 = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    expect(grillaC1).not.toBeNull();
    const fSinClase = grillaC1!.fechas[0];
    const fAusente = grillaC1!.fechas[1];
    const fTarde = grillaC1!.fechas[2];

    await guardarDiaSinClase(usuarioId, {
      cursoId: curso.id,
      fecha: fSinClase,
      motivo: "FERIADO",
      observacion: "Día de la Memoria",
    });
    await registrarAusencia(usuarioId, {
      alumnoId: alActivo.id,
      cursoId: curso.id,
      fecha: fAusente,
      tipo: "AUSENTE",
    });
    await registrarAusencia(usuarioId, {
      alumnoId: alActivo.id,
      cursoId: curso.id,
      fecha: fTarde,
      tipo: "TARDE",
    });

    // 1. Aislamiento: otro usuario o curso inexistente retorna null
    expect(await generarPdfAsistenciasCurso(otroUsuarioId, curso.id)).toBeNull();
    expect(
      await generarPdfAsistenciasCurso(usuarioId, "curso-inexistente")
    ).toBeNull();

    // 2. Por defecto incluye ambos cuatrimestres (1 página por cuatrimestre -> 2 páginas)
    const full = await generarPdfAsistenciasCurso(usuarioId, curso.id, {
      fechaIso: "2026-12-07",
    });
    expect(full).not.toBeNull();
    expect(full!.filename).toBe("Asistencias_3ro_1ra_Historia_2091.pdf");
    expect(full!.buffer.subarray(0, 5).toString("utf8")).toBe("%PDF-");
    expect(countPdfPages(full!.buffer)).toBe(2);

    const fullText = full!.buffer.toString("latin1");
    expect(fullText).toContain("ACOSTA, Valentina");
    expect(fullText).not.toContain("ZEBALLOS");
    expect(fullText).toContain("\\(Fer.\\)");
    expect(fullText).toContain("Día de la Memoria");
    expect(fullText).toContain("Firma del Docente");
    expect(fullText).toContain("07/12/2026");

    // 3. Filtrado opcional por cuatrimestre (1 página)
    const onlyC1 = await generarPdfAsistenciasCurso(usuarioId, curso.id, {
      cuatrimestre: 1,
    });
    expect(onlyC1).not.toBeNull();
    expect(onlyC1!.filename).toBe("Asistencias_3ro_1ra_Historia_2091_C1.pdf");
    expect(countPdfPages(onlyC1!.buffer)).toBe(1);
  });

  it("pagina horizontalmente en múltiples tramos cuando un cuatrimestre supera MAX_FECHAS_POR_TABLA", async () => {
    const inst = await crearInstitucion(usuarioId, {
      nombre: `EES Tramos ${suffix}`,
    });
    const anio = 2092;
    const ciclo = await crearCicloLectivo(usuarioId, {
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-07-01`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-12-01`,
    });

    // 3 días por semana -> ~52 fechas en C1 (> MAX_FECHAS_POR_TABLA = 20 -> 3 tramos/páginas)
    const curso = await crearCurso(usuarioId, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "4to",
      division: "2da",
      materia: "Matemática",
      horarios: [
        { diaSemana: 1, horaInicio: "08:00", horaFin: "10:00" },
        { diaSemana: 3, horaInicio: "08:00", horaFin: "10:00" },
        { diaSemana: 5, horaInicio: "08:00", horaFin: "10:00" },
      ],
    });

    await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Méndez",
      nombre: "Sofía",
    });

    const grillaC1 = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    expect(grillaC1!.fechas.length).toBeGreaterThan(MAX_FECHAS_POR_TABLA * 2);
    const expectedTramos = Math.ceil(
      grillaC1!.fechas.length / MAX_FECHAS_POR_TABLA
    );

    const pdfC1 = await generarPdfAsistenciasCurso(usuarioId, curso.id, {
      cuatrimestre: 1,
    });
    expect(pdfC1).not.toBeNull();
    expect(pdfC1!.filename).toBe("Asistencias_4to_2da_Matematica_2092_C1.pdf");
    expect(countPdfPages(pdfC1!.buffer)).toBe(expectedTramos);

    const text = pdfC1!.buffer.toString("latin1");
    expect(text).toContain(`Tramo 1/${expectedTramos}`);
    expect(text).toContain(`Tramo ${expectedTramos}/${expectedTramos}`);
  });
});
