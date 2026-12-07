import ExcelJS from "exceljs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import {
  DomainConflictError,
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
  listarCursos,
} from "@/lib/services/institutions-and-cycles";
import {
  crearAlumno,
  obtenerGrillaAusencias,
  registrarAusencia,
} from "@/lib/services/attendance-tracking";
import {
  crearContenido,
  crearNapCurso,
  listarTiposActividad,
  obtenerGrillaCalificaciones,
  registrarCalificacion,
} from "@/lib/services/contents-and-grading";
import {
  guardarInformeFinalAlumno,
  obtenerInformeFinalCurso,
} from "@/lib/services/final-report";
import { generarExcelCurso } from "@/lib/services/course-excel";
import { previsualizarImportacionAlumnos } from "@/lib/services/student-import";
import {
  archivarAlumno,
  eliminarAlumnoArchivado,
  eliminarTodosAlumnosArchivados,
  listarAlumnosCurso,
  recuperarAlumno,
} from "@/lib/services/students";
import { ForbiddenResourceError } from "@/lib/services/ownership";

const suffix = `arch-${Date.now()}`;
let usuarioAId = "";
let usuarioBId = "";

beforeAll(async () => {
  const [uA, uB] = await Promise.all([
    prisma.usuario.create({
      data: {
        nombre: "Docente Archivo A",
        login: `arch_a_${suffix}`,
        passwordHash: await hashPassword("TestPass123"),
      },
    }),
    prisma.usuario.create({
      data: {
        nombre: "Docente Archivo B",
        login: `arch_b_${suffix}`,
        passwordHash: await hashPassword("TestPass123"),
      },
    }),
  ]);
  usuarioAId = uA.id;
  usuarioBId = uB.id;
});

afterAll(async () => {
  const ids = [usuarioAId, usuarioBId].filter(Boolean);
  if (ids.length > 0) {
    await prisma.curso.deleteMany({
      where: { institucion: { usuarioId: { in: ids } } },
    });
    await prisma.usuario.deleteMany({ where: { id: { in: ids } } });
  }
});

describe("Archivado, recuperación y eliminación definitiva de estudiantes", () => {
  it("oculta archivados de Asistencias, Calificaciones, Informe Final y Excel, recupera con historial intacto, bloquea borrado en activos y permite borrado individual/masivo en archivados", async () => {
    const inst = await crearInstitucion(usuarioAId, {
      nombre: `Col Arch ${suffix}`,
    });
    const ciclo = await crearCicloLectivo(usuarioAId, {
      anio: 2096,
      c1Inicio: "2096-03-01",
      c1Fin: "2096-07-01",
      c2Inicio: "2096-08-01",
      c2Fin: "2096-12-01",
    });
    const curso = await crearCurso(usuarioAId, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "3°",
      division: "B",
      materia: "Geografía",
      horarios: [{ diaSemana: 2, horaInicio: "08:00", horaFin: "10:00" }],
    });

    const alActivo = await crearAlumno(usuarioAId, {
      cursoId: curso.id,
      apellido: "Acosta",
      nombre: "Sofía",
      documento: "50111222",
    });
    const alParaArchivar = await crearAlumno(usuarioAId, {
      cursoId: curso.id,
      apellido: "Benítez",
      nombre: "Mateo",
      documento: "50333444",
    });
    const alSegundoArch = await crearAlumno(usuarioAId, {
      cursoId: curso.id,
      apellido: "Castro",
      nombre: "Valentina",
      documento: "50555666",
    });

    // Registrar asistencia, nota e informe final en alParaArchivar
    const grillaInit = await obtenerGrillaAusencias(usuarioAId, curso.id, 1);
    const primeraFecha = grillaInit!.fechas[0];
    await registrarAusencia(usuarioAId, {
      cursoId: curso.id,
      alumnoId: alParaArchivar.id,
      fecha: primeraFecha,
      tipo: "AUSENTE",
    });

    const tipos = await listarTiposActividad();
    const nap = await crearNapCurso(usuarioAId, {
      cursoId: curso.id,
      codigo: "NAP 1",
      descripcion: "Cartografía",
    });
    const contenido = await crearContenido(usuarioAId, {
      cursoId: curso.id,
      nombre: "TP Mapas",
      fecha: "2096-04-08",
      unidadId: curso.unidades[0].id,
      tipoActividadId: tipos[0].id,
      napId: nap.id,
    });
    await registrarCalificacion(usuarioAId, {
      alumnoId: alParaArchivar.id,
      contenidoId: contenido.id,
      nota: 9,
    });
    await guardarInformeFinalAlumno(usuarioAId, {
      alumnoId: alParaArchivar.id,
      observaciones: "Pase temporal",
    });

    // 1. No se puede eliminar directamente un alumno activo
    await expect(
      eliminarAlumnoArchivado(usuarioAId, alParaArchivar.id)
    ).rejects.toThrow(DomainConflictError);

    // 2. Archivar a Benítez, Mateo
    await archivarAlumno(usuarioAId, alParaArchivar.id);

    const nomina = await listarAlumnosCurso(usuarioAId, curso.id);
    expect(nomina?.activos.map((a) => a.apellido)).toEqual(["Acosta", "Castro"]);
    expect(nomina?.archivados.map((a) => a.apellido)).toEqual(["Benítez"]);

    // 3. Excluido de Asistencias, Calificaciones, Informe Final, conteo de cursos y Excel
    const grillaAus = await obtenerGrillaAusencias(usuarioAId, curso.id, 1);
    expect(grillaAus?.alumnos.map((a) => a.apellido)).toEqual(["Acosta", "Castro"]);

    const grillaCal = await obtenerGrillaCalificaciones(usuarioAId, curso.id);
    expect(grillaCal?.alumnos.map((a) => a.apellido)).toEqual(["Acosta", "Castro"]);

    const informe = await obtenerInformeFinalCurso(usuarioAId, curso.id);
    expect(informe?.filas.map((f) => f.apellido)).toEqual(["Acosta", "Castro"]);

    const cursosLista = await listarCursos(usuarioAId);
    const cursoResumen = cursosLista.find((c) => c.id === curso.id);
    expect(cursoResumen?._count.alumnos).toBe(2);

    const excelResult = await generarExcelCurso(usuarioAId, curso.id);
    expect(excelResult).toBeTruthy();
    const wbExport = new ExcelJS.Workbook();
    await wbExport.xlsx.load(excelResult!.buffer as unknown as ArrayBuffer);
    const sheetInf = wbExport.getWorksheet("Informe Final")!;
    const textosFilas: string[] = [];
    sheetInf.eachRow((r) => textosFilas.push(JSON.stringify(r.values)));
    expect(textosFilas.join(" ")).toContain("ACOSTA");
    expect(textosFilas.join(" ")).not.toContain("BENÍTEZ");

    // 4. Importación Excel detecta duplicado archivado
    const wbImport = new ExcelJS.Workbook();
    const wsImport = wbImport.addWorksheet("Alumnos");
    wsImport.addRow(["Apellido", "Nombre", "DNI"]);
    wsImport.addRow(["Benítez", "Mateo", "50333444"]);
    const importBuf = Buffer.from(await wbImport.xlsx.writeBuffer());
    const preview = await previsualizarImportacionAlumnos(
      usuarioAId,
      curso.id,
      importBuf
    );
    expect(preview.ok).toBe(true);
    expect(preview.filas[0].duplicado).toBe(true);
    expect(preview.filas[0].duplicadoArchivado).toBe(true);
    expect(preview.filas[0].incluir).toBe(false);

    // 5. Recuperar a Benítez, Mateo y verificar que conserva asistencia, nota e informe
    await recuperarAlumno(usuarioAId, alParaArchivar.id);

    const grillaAusRec = await obtenerGrillaAusencias(usuarioAId, curso.id, 1);
    const filaAusRec = grillaAusRec?.alumnos.find(
      (a) => a.alumnoId === alParaArchivar.id
    );
    expect(filaAusRec?.totales.ausentes).toBe(1);

    const grillaCalRec = await obtenerGrillaCalificaciones(usuarioAId, curso.id);
    const filaCalRec = grillaCalRec?.alumnos.find(
      (a) => a.alumnoId === alParaArchivar.id
    );
    expect(filaCalRec?.notasPorContenido[contenido.id]).toBe(9);

    const informeRec = await obtenerInformeFinalCurso(usuarioAId, curso.id);
    const filaInfRec = informeRec?.filas.find(
      (f) => f.alumnoId === alParaArchivar.id
    );
    expect(filaInfRec?.observaciones).toBe("Pase temporal");

    // 6. Eliminación definitiva individual de un archivado
    await archivarAlumno(usuarioAId, alParaArchivar.id);
    await eliminarAlumnoArchivado(usuarioAId, alParaArchivar.id);

    const nominaTrasIndiv = await listarAlumnosCurso(usuarioAId, curso.id);
    expect(nominaTrasIndiv?.archivados).toHaveLength(0);
    expect(nominaTrasIndiv?.activos.map((a) => a.apellido)).toEqual([
      "Acosta",
      "Castro",
    ]);

    // 7. Eliminación definitiva masiva de archivados dejando activos intactos
    await archivarAlumno(usuarioAId, alSegundoArch.id);
    const resMasivo = await eliminarTodosAlumnosArchivados(usuarioAId, curso.id);
    expect(resMasivo.eliminados).toBe(1);

    const nominaFinal = await listarAlumnosCurso(usuarioAId, curso.id);
    expect(nominaFinal?.archivados).toHaveLength(0);
    expect(nominaFinal?.activos.map((a) => a.id)).toEqual([alActivo.id]);

    // 8. Aislamiento multi-tenant: usuarioB no puede acceder ni operar
    expect(await listarAlumnosCurso(usuarioBId, curso.id)).toBeNull();
    await expect(archivarAlumno(usuarioBId, alActivo.id)).rejects.toThrow(
      ForbiddenResourceError
    );
    await expect(
      eliminarTodosAlumnosArchivados(usuarioBId, curso.id)
    ).rejects.toThrow(ForbiddenResourceError);
  });
});
