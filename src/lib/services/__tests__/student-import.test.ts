import ExcelJS from "exceljs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import {
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
} from "@/lib/services/institutions-and-cycles";
import { crearAlumno } from "@/lib/services/attendance-tracking";
import {
  confirmarImportacionAlumnos,
  generarPlantillaAlumnosExcel,
  previsualizarImportacionAlumnos,
} from "@/lib/services/student-import";

const suffix = `imp-${Date.now()}`;
let usuarioId = "";
let cursoId = "";

beforeAll(async () => {
  const u = await prisma.usuario.create({
    data: {
      nombre: "Test Import",
      login: `test_${suffix}`,
      passwordHash: await hashPassword("TestPass123"),
    },
  });
  usuarioId = u.id;

  const inst = await crearInstitucion(usuarioId, { nombre: `Col Imp ${suffix}` });
  const ciclo = await crearCicloLectivo(usuarioId, {
    anio: 2091,
    c1Inicio: "2091-03-01",
    c1Fin: "2091-07-01",
    c2Inicio: "2091-08-01",
    c2Fin: "2091-12-01",
  });
  const curso = await crearCurso(usuarioId, {
    institucionId: inst.id,
    cicloLectivoId: ciclo.id,
    anioEscolar: "2do",
    division: "1ra",
    materia: "Lengua",
    horarios: [{ diaSemana: 1, horaInicio: "08:00", horaFin: "10:00" }],
  });
  cursoId = curso.id;

  await crearAlumno(usuarioId, {
    cursoId,
    apellido: "Gómez",
    nombre: "María",
    documento: "52194420",
  });
});

afterAll(async () => {
  if (usuarioId) {
    await prisma.curso.deleteMany({ where: { institucion: { usuarioId } } });
    await prisma.usuario.deleteMany({ where: { id: usuarioId } });
  }
});

describe("Servicio student-import", () => {
  it("soporta multi-hoja, bloquea hoja con más de un curso, detecta duplicados y confirma en transacción", async () => {
    const wb = new ExcelJS.Workbook();

    // Hoja 1: mezcla 2 cursos -> debe dar error
    const wsMix = wb.addWorksheet("Mezclado");
    wsMix.addRow(["Curso", "Apellido", "Nombre", "DNI"]);
    wsMix.addRow(["2do 1ra", "Sosa", "Juan", "50000111"]);
    wsMix.addRow(["2do 2da", "Díaz", "Ana", "50000222"]);

    // Hoja 2: un solo curso, incluye duplicado + nuevo con columna única
    const wsOk = wb.addWorksheet("2do 1ra");
    wsOk.addRow(["Estudiante", "DNI"]);
    wsOk.addRow(["GÓMEZ, María", "52194420"]); // duplicado
    wsOk.addRow(["Sosa, Juan", "50000111"]); // nuevo
    wsOk.addRow(["Díaz, Ana", ""]); // nuevo sin DNI

    const buf = Buffer.from(await wb.xlsx.writeBuffer());

    // Por defecto toma la primera hoja ("Mezclado") y rechaza por múltiples cursos
    const prev1 = await previsualizarImportacionAlumnos(usuarioId, cursoId, buf);
    expect(prev1.ok).toBe(false);
    expect(prev1.sheetNames).toEqual(["Mezclado", "2do 1ra"]);
    expect(prev1.cursosDetectados).toEqual(["2do 1ra", "2do 2da"]);
    expect(prev1.error).toMatch(/más de un curso/i);

    // Al elegir la hoja "2do 1ra", parsea correctamente y marca duplicado
    const prev2 = await previsualizarImportacionAlumnos(
      usuarioId,
      cursoId,
      buf,
      "2do 1ra"
    );
    expect(prev2.ok).toBe(true);
    expect(prev2.selectedSheet).toBe("2do 1ra");
    expect(prev2.filas).toHaveLength(3);
    expect(prev2.filas[0]).toMatchObject({
      apellido: "GÓMEZ",
      nombre: "María",
      duplicado: true,
      incluir: false,
    });
    expect(prev2.filas[1]).toMatchObject({
      apellido: "Sosa",
      nombre: "Juan",
      documento: "50000111",
      duplicado: false,
      incluir: true,
    });

    // Confirmar importación de los 2 alumnos nuevos (con edición en uno)
    const conf = await confirmarImportacionAlumnos(usuarioId, cursoId, {
      alumnos: [
        { apellido: "Sosa", nombre: "Juan Carlos", documento: "50000111" },
        { apellido: "Díaz", nombre: "Ana", documento: "" },
      ],
    });
    expect(conf.importados).toBe(2);

    const total = await prisma.alumno.count({ where: { cursoId } });
    expect(total).toBe(3);
  });

  it("genera una plantilla .xlsx válida descargable", async () => {
    const plantilla = await generarPlantillaAlumnosExcel();
    expect(plantilla.subarray(0, 2).toString("utf8")).toBe("PK");
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(plantilla as unknown as ArrayBuffer);
    expect(wb.worksheets[0].name).toBe("Alumnos");
  });
});
