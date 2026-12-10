import ExcelJS from "exceljs";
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
import {
  crearContenido,
  crearNapCurso,
  crearTipoActividad,
  registrarCalificacion,
} from "@/lib/services/contents-and-grading";
import { generarExcelCurso } from "@/lib/services/course-excel";

const suffix = `xls-${Date.now()}`;
let usuarioId = "";
let tipoId = "";

beforeAll(async () => {
  const u = await prisma.usuario.create({
    data: {
      nombre: "Test Excel",
      login: `test_${suffix}`,
      passwordHash: await hashPassword("TestPass123"),
    },
  });
  usuarioId = u.id;
});

afterAll(async () => {
  if (usuarioId) {
    await prisma.curso.deleteMany({ where: { institucion: { usuarioId } } });
    await prisma.usuario.deleteMany({ where: { id: usuarioId } });
  }
  if (tipoId) await prisma.tipoActividad.deleteMany({ where: { id: tipoId } });
});

describe("Servicio course-excel", () => {
  it("genera un .xlsx válido con 3 hojas (Informe Final, Asistencias C1+C2 y Calificaciones C1+C2)", async () => {
    const inst = await crearInstitucion(usuarioId, { nombre: `Col XLS ${suffix}` });
    const anio = 2089;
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
      anioEscolar: "4to",
      division: "1ra",
      materia: "Biología",
      horarios: [{ diaSemana: 2, horaInicio: "14:00", horaFin: "16:00" }],
    });

    const al = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Pérez",
      nombre: "Lucía",
      documento: "50111222",
    });

    const grillaC1 = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    const fechaSinClase = grillaC1!.fechas[0];
    const fechaAusente = grillaC1!.fechas[1];

    await guardarDiaSinClase(usuarioId, {
      cursoId: curso.id,
      fecha: fechaSinClase,
      motivo: "AUSENCIA_DOCENTE",
    });
    await registrarAusencia(usuarioId, {
      alumnoId: al.id,
      cursoId: curso.id,
      fecha: fechaAusente,
      tipo: "AUSENTE",
    });

    const tipo = await crearTipoActividad({ nombre: `EvalXls-${suffix}` });
    tipoId = tipo.id;
    const nap = await crearNapCurso(usuarioId, {
      cursoId: curso.id,
      codigo: "NAP 1",
      descripcion: "Célula y tejidos",
    });

    const contC1 = await crearContenido(usuarioId, {
      cursoId: curso.id,
      nombre: "TP Célula",
      fecha: `${anio}-04-15`,
      unidadId: curso.unidades[0].id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });
    const contC2 = await crearContenido(usuarioId, {
      cursoId: curso.id,
      nombre: "TP Genética",
      fecha: `${anio}-09-15`,
      unidadId: curso.unidades[1].id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });

    await registrarCalificacion(usuarioId, {
      alumnoId: al.id,
      contenidoId: contC1.id,
      nota: 8,
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: al.id,
      contenidoId: contC2.id,
      nota: 9,
    });

    const res = await generarExcelCurso(usuarioId, curso.id);
    expect(res).not.toBeNull();
    expect(res!.filename).toMatch(/^4to_1ra_Biologia_2089\.xlsx$/);
    // Firma ZIP de archivo .xlsx ("PK")
    expect(res!.buffer.subarray(0, 2).toString("utf8")).toBe("PK");

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(res!.buffer as unknown as ArrayBuffer);

    expect(wb.worksheets.map((w) => w.name)).toEqual([
      "Informe Final",
      "Asistencias",
      "Calificaciones",
    ]);

    // Hoja 1: Informe Final
    const wsInf = wb.getWorksheet("Informe Final")!;
    const infText = JSON.stringify(wsInf.getSheetValues());
    expect(infText).toContain("PÉREZ, Lucía");
    expect(infText).toContain("50111222");
    expect(infText).toContain("TEA");

    // Hoja 2: Asistencias con C1 a la izquierda y C2 a la derecha sin repetir alumnos
    const wsAsist = wb.getWorksheet("Asistencias")!;
    const asistRows = wsAsist.getSheetValues();
    const asistText = JSON.stringify(asistRows);
    expect(asistText).toContain("1.º Cuatrimestre");
    expect(asistText).toContain("2.º Cuatrimestre");
    expect(asistText).toContain("(Doc.)");
    expect(asistText).toContain("—");
    // El alumno aparece una sola vez en la hoja (fila única para C1 + C2)
    const asistStudentRows = asistRows.filter(
      (r) => Array.isArray(r) && r[1] === "Pérez, Lucía"
    );
    expect(asistStudentRows).toHaveLength(1);
    const asistHeader = asistRows[4] as unknown[];
    expect(asistHeader.indexOf("Aus. C1")).toBeGreaterThan(1);
    expect(asistHeader.indexOf("Aus. C2")).toBeGreaterThan(
      asistHeader.indexOf("Aus. C1")
    );

    // Hoja 3: Calificaciones con C1 a la izquierda y C2 a la derecha en orden Calificación, Intermedio y Promedio
    const wsCalif = wb.getWorksheet("Calificaciones")!;
    const califRows = wsCalif.getSheetValues();
    const califText = JSON.stringify(califRows);
    expect(califText).toContain("1.º Cuatrimestre");
    expect(califText).toContain("2.º Cuatrimestre");
    expect(califText).toContain("TP Célula");
    expect(califText).toContain("TP Genética");
    expect(califText).toContain("TEA");
    // El alumno aparece una sola vez en la hoja (fila única para C1 + C2)
    const califStudentRows = califRows.filter(
      (r) => Array.isArray(r) && r[1] === "Pérez, Lucía"
    );
    expect(califStudentRows).toHaveLength(1);
    const califHeader = califRows[4] as unknown[];
    const idxCalifC1 = califHeader.indexOf("Calificación C1");
    const idxIntermC1 = califHeader.indexOf("Intermedio C1");
    const idxPromC1 = califHeader.indexOf("Promedio C1");
    const idxCalifC2 = califHeader.indexOf("Calificación C2");
    const idxIntermC2 = califHeader.indexOf("Intermedio C2");
    const idxPromC2 = califHeader.indexOf("Promedio C2");
    expect(idxCalifC1).toBeGreaterThan(1);
    expect(idxIntermC1).toBe(idxCalifC1 + 1);
    expect(idxPromC1).toBe(idxIntermC1 + 1);
    expect(idxCalifC2).toBeGreaterThan(idxPromC1);
    expect(idxIntermC2).toBe(idxCalifC2 + 1);
    expect(idxPromC2).toBe(idxIntermC2 + 1);
  });

  it("aplica colores por rango en la hoja Calificaciones (rojo < 4, verde 4 a < 7, azul 7 a 10 y neutro vacío)", async () => {
    const inst = await crearInstitucion(usuarioId, {
      nombre: `Col Colores ${suffix}`,
    });
    const anio = 2090;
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
      anioEscolar: "5to",
      division: "2da",
      materia: "Historia",
      horarios: [{ diaSemana: 3, horaInicio: "08:00", horaFin: "10:00" }],
    });

    const alRojo = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Álvarez",
      nombre: "Rojo",
    });
    const alVerde = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Benítez",
      nombre: "Verde",
    });
    const alAzul = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Castro",
      nombre: "Azul",
    });

    const tipo = await crearTipoActividad({ nombre: `EvalCol-${suffix}` });
    const nap = await crearNapCurso(usuarioId, {
      cursoId: curso.id,
      codigo: "NAP C",
      descripcion: "Procesos históricos",
    });

    const contC1 = await crearContenido(usuarioId, {
      cursoId: curso.id,
      nombre: "Parcial C1",
      fecha: `${anio}-05-10`,
      unidadId: curso.unidades[0].id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });
    await crearContenido(usuarioId, {
      cursoId: curso.id,
      nombre: "Parcial C2",
      fecha: `${anio}-09-10`,
      unidadId: curso.unidades[1].id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });

    // C1: 2.50 (rojo), 5.50 (verde), 8.25 (azul); C2 queda sin notas (neutro)
    await registrarCalificacion(usuarioId, {
      alumnoId: alRojo.id,
      contenidoId: contC1.id,
      nota: 2.5,
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: alVerde.id,
      contenidoId: contC1.id,
      nota: 5.5,
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: alAzul.id,
      contenidoId: contC1.id,
      nota: 8.25,
    });

    const res = await generarExcelCurso(usuarioId, curso.id);
    expect(res).not.toBeNull();

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(res!.buffer as unknown as ArrayBuffer);
    const wsCalif = wb.getWorksheet("Calificaciones")!;

    const findRowByCol = (
      sheet: ExcelJS.Worksheet,
      col: number,
      text: string
    ) => {
      let found: ExcelJS.Row | undefined;
      sheet.eachRow((r) => {
        if (r.getCell(col).value === text) found = r;
      });
      expect(found).toBeDefined();
      return found!;
    };

    // Col 2 = Parcial C1 (con fecha 10/05), Col 3 = Calificación C1, Col 4 = Intermedio C1, Col 5 = Promedio C1, Col 6 = Parcial C2 (con fecha 10/09)
    const headerRowCalif = wsCalif.getRow(4);
    expect(String(headerRowCalif.getCell(2).value)).toContain("Parcial C1");
    expect(String(headerRowCalif.getCell(2).value)).toContain("10/05");
    expect(String(headerRowCalif.getCell(6).value)).toContain("Parcial C2");
    expect(String(headerRowCalif.getCell(6).value)).toContain("10/09");

    const rowRojo = findRowByCol(wsCalif, 1, "Álvarez, Rojo");
    expect(rowRojo.getCell(4).value).toBe("TED");
    expect(rowRojo.getCell(2).font?.color?.argb).toBe("FFDC2626");
    expect(rowRojo.getCell(3).font?.color?.argb).toBe("FFDC2626");
    expect(rowRojo.getCell(4).font?.color?.argb).toBe("FFDC2626");
    expect(rowRojo.getCell(5).font?.color?.argb).toBe("FFDC2626");
    expect(rowRojo.getCell(6).font?.color?.argb).toBe("FF0F172A");

    const rowVerde = findRowByCol(wsCalif, 1, "Benítez, Verde");
    expect(rowVerde.getCell(4).value).toBe("TEP");
    expect(rowVerde.getCell(2).font?.color?.argb).toBe("FF2F5D0A");
    expect(rowVerde.getCell(3).font?.color?.argb).toBe("FF2F5D0A");
    expect(rowVerde.getCell(4).font?.color?.argb).toBe("FF2F5D0A");
    expect(rowVerde.getCell(5).font?.color?.argb).toBe("FF2F5D0A");

    const rowAzul = findRowByCol(wsCalif, 1, "Castro, Azul");
    expect(rowAzul.getCell(4).value).toBe("TEA");
    expect(rowAzul.getCell(2).font?.color?.argb).toBe("FF0A58A8");
    expect(rowAzul.getCell(3).font?.color?.argb).toBe("FF0A58A8");
    expect(rowAzul.getCell(4).font?.color?.argb).toBe("FF0A58A8");
    expect(rowAzul.getCell(5).font?.color?.argb).toBe("FF0A58A8");

    // En la hoja Informe Final, 1° CUATRIM = 5,50 de Benítez sigue en rojo normativo (< 7) y 1° INF. INTERM de Álvarez es TED
    const wsInf = wb.getWorksheet("Informe Final")!;
    const infRowVerde = findRowByCol(wsInf, 2, "BENÍTEZ, Verde");
    expect(infRowVerde.getCell(4).font?.color?.argb).toBe("FFDC2626");
    const infRowRojo = findRowByCol(wsInf, 2, "ÁLVAREZ, Rojo");
    expect(infRowRojo.getCell(3).value).toBe("TED");

    await prisma.curso.delete({ where: { id: curso.id } });
    await prisma.tipoActividad.deleteMany({ where: { id: tipo.id } });
  });
});
