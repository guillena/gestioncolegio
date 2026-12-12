import ExcelJS from "exceljs";
import {
  obtenerRangoColorCalificacion,
  obtenerRangoColorIntermedio,
  type RangoColorCalificacion,
  type ValoracionIntermedia,
} from "@/lib/domain/calificaciones";
import {
  formatFechaArgentina,
  formatFechaCorta,
  toIsoDate,
} from "@/lib/domain/ciclo-lectivo";
import { MOTIVO_SIN_CLASE_META } from "@/lib/domain/dias-sin-clase";
import {
  formatearCalifFinalInforme,
  formatearIntenC1Informe,
  formatearNotaInforme,
} from "@/lib/domain/informe-final";
import {
  obtenerGrillaAusencias,
  type GrillaAusenciasCurso,
} from "@/lib/services/attendance-tracking";
import {
  obtenerGrillaCalificaciones,
  type ContenidoGrilla,
  type FilaCalificacionesAlumno,
} from "@/lib/services/contents-and-grading";
import { obtenerInformeFinalCurso } from "@/lib/services/final-report";

const BRAND_PRIMARY_ARGB = "FF0A58A8";
const BRAND_PRIMARY_ALT_ARGB = "FF084685";
const BRAND_BG_ARGB = "FFE9EEF4";
const BORDER_SUBTLE_ARGB = "FFE2E8F0";
const BORDER_GROUP_ARGB = "FF0A58A8";
const TEXT_PRIMARY_ARGB = "FF0F172A";
const TEXT_MUTED_ARGB = "FF64748B";
const ALERT_RED_ARGB = "FFDC2626";
const SUPPORT_GREEN_TEXT = "FF2F5D0A";
const ALERT_SOFT_BG = "FFFDECEC";
const ALERT_SOFT_TEXT = "FF991B1B";
const SIN_CLASE_BG = "FFE2E8F0";

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: BORDER_SUBTLE_ARGB } },
  left: { style: "thin", color: { argb: BORDER_SUBTLE_ARGB } },
  bottom: { style: "thin", color: { argb: BORDER_SUBTLE_ARGB } },
  right: { style: "thin", color: { argb: BORDER_SUBTLE_ARGB } },
};

function sanitizeFilename(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.height = 24;
  row.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: BRAND_PRIMARY_ARGB },
    };
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = THIN_BORDER;
  });
}

function buildAsistenciasSheet(
  workbook: ExcelJS.Workbook,
  tituloCurso: string,
  grillaC1: GrillaAusenciasCurso,
  grillaC2: GrillaAusenciasCurso
) {
  const sheet = workbook.addWorksheet("Asistencias", {
    views: [{ state: "frozen", xSplit: 1, ySplit: 4 }],
  });

  // Fila 1: Título
  const titleRow = sheet.addRow([`Asistencias — ${tituloCurso}`]);
  titleRow.font = { bold: true, size: 12, color: { argb: TEXT_PRIMARY_ARGB } };
  titleRow.height = 24;

  // Fila 2: Espacio
  sheet.addRow([]);

  const c1StartCol = 2;
  const c1ColCount = grillaC1.fechas.length + 3; // fechas C1 + Aus/Just/Tar
  const c1EndCol = c1StartCol + c1ColCount - 1;
  const c2StartCol = c1EndCol + 1;
  const c2ColCount = grillaC2.fechas.length + 3; // fechas C2 + Aus/Just/Tar
  const c2EndCol = c2StartCol + c2ColCount - 1;

  // Fila 3: Fila agrupadora (1.º Cuatrimestre | 2.º Cuatrimestre)
  const groupValues = new Array<string>(c2EndCol).fill("");
  groupValues[0] = "";
  groupValues[c1StartCol - 1] = `1.º Cuatrimestre (${grillaC1.clasesEfectivas} clases efectivas)`;
  groupValues[c2StartCol - 1] = `2.º Cuatrimestre (${grillaC2.clasesEfectivas} clases efectivas)`;
  const groupRow = sheet.addRow(groupValues);
  groupRow.height = 22;

  sheet.mergeCells(3, c1StartCol, 3, c1EndCol);
  sheet.mergeCells(3, c2StartCol, 3, c2EndCol);

  for (let col = 1; col <= c2EndCol; col++) {
    const cell = groupRow.getCell(col);
    cell.border = THIN_BORDER;
    if (col >= c1StartCol && col <= c1EndCol) {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: BRAND_BG_ARGB } };
      cell.font = { bold: true, size: 10, color: { argb: BRAND_PRIMARY_ARGB } };
      cell.alignment = { vertical: "middle", horizontal: "center" };
    } else if (col >= c2StartCol && col <= c2EndCol) {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDCE7F3" } };
      cell.font = { bold: true, size: 10, color: { argb: BRAND_PRIMARY_ALT_ARGB } };
      cell.alignment = { vertical: "middle", horizontal: "center" };
    }
  }
  groupRow.getCell(c2StartCol).border = {
    ...THIN_BORDER,
    left: { style: "medium", color: { argb: BORDER_GROUP_ARGB } },
  };

  // Fila 4: Encabezados de columna (Alumno | Fechas C1 | Totales C1 | Fechas C2 | Totales C2)
  const headerLabels = [
    "Alumno",
    ...grillaC1.fechas.map((f) => {
      const sc = grillaC1.diasSinClase[f];
      return sc
        ? `${formatFechaCorta(f)} (${MOTIVO_SIN_CLASE_META[sc.motivo].shortLabel})`
        : formatFechaCorta(f);
    }),
    "Aus. C1",
    "Just. C1",
    "Tar. C1",
    ...grillaC2.fechas.map((f) => {
      const sc = grillaC2.diasSinClase[f];
      return sc
        ? `${formatFechaCorta(f)} (${MOTIVO_SIN_CLASE_META[sc.motivo].shortLabel})`
        : formatFechaCorta(f);
    }),
    "Aus. C2",
    "Just. C2",
    "Tar. C2",
  ];
  const headerRow = sheet.addRow(headerLabels);
  styleHeaderRow(headerRow);
  headerRow.getCell(1).alignment = { vertical: "middle", horizontal: "left" };

  // Diferenciar ligeramente tono del header de C2 y días sin clase
  for (let col = c2StartCol; col <= c2EndCol; col++) {
    headerRow.getCell(col).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: BRAND_PRIMARY_ALT_ARGB },
    };
  }
  headerRow.getCell(c2StartCol).border = {
    ...THIN_BORDER,
    left: { style: "medium", color: { argb: "FFFFFFFF" } },
  };

  grillaC1.fechas.forEach((f, idx) => {
    if (f in grillaC1.diasSinClase) {
      headerRow.getCell(c1StartCol + idx).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF475569" },
      };
    }
  });
  grillaC2.fechas.forEach((f, idx) => {
    if (f in grillaC2.diasSinClase) {
      headerRow.getCell(c2StartCol + idx).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF475569" },
      };
    }
  });

  // Filas de alumnos (una única fila por alumno)
  if (grillaC1.alumnos.length === 0) {
    const emptyRow = sheet.addRow(["Sin alumnos registrados"]);
    emptyRow.getCell(1).font = { italic: true, color: { argb: TEXT_MUTED_ARGB } };
  } else {
    const mapC2 = new Map(grillaC2.alumnos.map((al) => [al.alumnoId, al]));

    for (const alC1 of grillaC1.alumnos) {
      const alC2 = mapC2.get(alC1.alumnoId);
      const values: (string | number)[] = [
        `${alC1.apellido}, ${alC1.nombre}`,
        ...grillaC1.fechas.map((f) => {
          if (f in grillaC1.diasSinClase) return "—";
          const tipo = alC1.porFecha[f];
          if (tipo === "AUSENTE") return "A";
          if (tipo === "JUSTIFICADA") return "J";
          if (tipo === "TARDE") return "T";
          return "";
        }),
        alC1.totales.ausentes,
        alC1.totales.justificadas,
        alC1.totales.tardes,
        ...grillaC2.fechas.map((f) => {
          if (f in grillaC2.diasSinClase) return "—";
          const tipo = alC2?.porFecha[f];
          if (tipo === "AUSENTE") return "A";
          if (tipo === "JUSTIFICADA") return "J";
          if (tipo === "TARDE") return "T";
          return "";
        }),
        alC2?.totales.ausentes ?? 0,
        alC2?.totales.justificadas ?? 0,
        alC2?.totales.tardes ?? 0,
      ];

      const row = sheet.addRow(values);
      row.eachCell((cell, colNumber) => {
        cell.border = THIN_BORDER;
        cell.font = { size: 10, color: { argb: TEXT_PRIMARY_ARGB } };
        cell.alignment = {
          vertical: "middle",
          horizontal: colNumber === 1 ? "left" : "center",
        };
      });
      row.getCell(c2StartCol).border = {
        ...THIN_BORDER,
        left: { style: "medium", color: { argb: BORDER_GROUP_ARGB } },
      };

      const styleDateCells = (
        grilla: GrillaAusenciasCurso,
        porFecha: Record<string, "AUSENTE" | "JUSTIFICADA" | "TARDE"> | undefined,
        startCol: number
      ) => {
        grilla.fechas.forEach((f, idx) => {
          const cell = row.getCell(startCol + idx);
          if (f in grilla.diasSinClase) {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: SIN_CLASE_BG },
            };
            cell.font = { size: 10, color: { argb: TEXT_MUTED_ARGB } };
          } else if (porFecha?.[f] === "AUSENTE") {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: ALERT_SOFT_BG },
            };
            cell.font = { bold: true, size: 10, color: { argb: ALERT_SOFT_TEXT } };
          } else if (porFecha?.[f] === "JUSTIFICADA") {
            cell.font = { bold: true, size: 10, color: { argb: BRAND_PRIMARY_ARGB } };
          } else if (porFecha?.[f] === "TARDE") {
            cell.font = { bold: true, size: 10, color: { argb: "FF92400E" } };
          }
        });
      };

      styleDateCells(grillaC1, alC1.porFecha, c1StartCol);
      styleDateCells(grillaC2, alC2?.porFecha, c2StartCol);
    }
  }

  sheet.getColumn(1).width = 28;
  for (let col = 2; col <= c2EndCol; col++) {
    sheet.getColumn(col).width = 11;
  }
}

function buildCalificacionesSheet(
  workbook: ExcelJS.Workbook,
  tituloCurso: string,
  contenidosC1: ContenidoGrilla[],
  contenidosC2: ContenidoGrilla[],
  alumnos: FilaCalificacionesAlumno[]
) {
  const sheet = workbook.addWorksheet("Calificaciones", {
    views: [{ state: "frozen", xSplit: 1, ySplit: 4 }],
  });

  // Fila 1: Título
  const titleRow = sheet.addRow([`Calificaciones — ${tituloCurso}`]);
  titleRow.font = { bold: true, size: 12, color: { argb: TEXT_PRIMARY_ARGB } };
  titleRow.height = 24;

  // Fila 2: Espacio
  sheet.addRow([]);

  const c1StartCol = 2;
  const c1ColCount = contenidosC1.length + 3; // contenidos C1 + Calificación/Intermedio/Promedio
  const c1EndCol = c1StartCol + c1ColCount - 1;
  const c2StartCol = c1EndCol + 1;
  const c2ColCount = contenidosC2.length + 3; // contenidos C2 + Calificación/Intermedio/Promedio
  const c2EndCol = c2StartCol + c2ColCount - 1;

  // Fila 3: Fila agrupadora (1.º Cuatrimestre | 2.º Cuatrimestre)
  const groupValues = new Array<string>(c2EndCol).fill("");
  groupValues[c1StartCol - 1] = `1.º Cuatrimestre (${contenidosC1.length} contenidos)`;
  groupValues[c2StartCol - 1] = `2.º Cuatrimestre (${contenidosC2.length} contenidos)`;
  const groupRow = sheet.addRow(groupValues);
  groupRow.height = 22;

  sheet.mergeCells(3, c1StartCol, 3, c1EndCol);
  sheet.mergeCells(3, c2StartCol, 3, c2EndCol);

  for (let col = 1; col <= c2EndCol; col++) {
    const cell = groupRow.getCell(col);
    cell.border = THIN_BORDER;
    if (col >= c1StartCol && col <= c1EndCol) {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: BRAND_BG_ARGB } };
      cell.font = { bold: true, size: 10, color: { argb: BRAND_PRIMARY_ARGB } };
      cell.alignment = { vertical: "middle", horizontal: "center" };
    } else if (col >= c2StartCol && col <= c2EndCol) {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDCE7F3" } };
      cell.font = { bold: true, size: 10, color: { argb: BRAND_PRIMARY_ALT_ARGB } };
      cell.alignment = { vertical: "middle", horizontal: "center" };
    }
  }
  groupRow.getCell(c2StartCol).border = {
    ...THIN_BORDER,
    left: { style: "medium", color: { argb: BORDER_GROUP_ARGB } },
  };

  // Fila 4: Encabezados de columna (Alumno | Contenidos C1 | Calificación/Intermedio/Promedio C1 | Contenidos C2 | Calificación/Intermedio/Promedio C2)
  const formatContenidoHeader = (c: ContenidoGrilla) =>
    `${c.nombre}\n${formatFechaCorta(c.fechaIso)} · U.${c.unidadRomano} · ${c.tipoActividadNombre} · ${c.napCodigo}`;

  const headerLabels = [
    "Alumno",
    ...contenidosC1.map(formatContenidoHeader),
    "Calificación C1",
    "Intermedio C1",
    "Promedio C1",
    ...contenidosC2.map(formatContenidoHeader),
    "Calificación C2",
    "Intermedio C2",
    "Promedio C2",
  ];
  const headerRow = sheet.addRow(headerLabels);
  styleHeaderRow(headerRow);
  headerRow.height = 34;
  headerRow.getCell(1).alignment = { vertical: "middle", horizontal: "left" };

  for (let col = c2StartCol; col <= c2EndCol; col++) {
    headerRow.getCell(col).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: BRAND_PRIMARY_ALT_ARGB },
    };
  }
  headerRow.getCell(c2StartCol).border = {
    ...THIN_BORDER,
    left: { style: "medium", color: { argb: "FFFFFFFF" } },
  };

  // Filas de alumnos (una única fila por alumno)
  if (alumnos.length === 0) {
    const emptyRow = sheet.addRow(["Sin alumnos registrados"]);
    emptyRow.getCell(1).font = { italic: true, color: { argb: TEXT_MUTED_ARGB } };
  } else {
    for (const al of alumnos) {
      const r1 = al.resumenC1;
      const r2 = al.resumenC2;
      const values: (string | number)[] = [
        `${al.apellido}, ${al.nombre}`,
        ...contenidosC1.map((c) => {
          const nota = al.notasPorContenido[c.id];
          return nota !== undefined ? nota : "";
        }),
        r1.calificacion !== null ? r1.calificacion : "",
        r1.intermedio,
        r1.promedioExacto !== null ? Number(r1.promedioExacto.toFixed(2)) : "",
        ...contenidosC2.map((c) => {
          const nota = al.notasPorContenido[c.id];
          return nota !== undefined ? nota : "";
        }),
        r2.calificacion !== null ? r2.calificacion : "",
        r2.intermedio,
        r2.promedioExacto !== null ? Number(r2.promedioExacto.toFixed(2)) : "",
      ];

      const row = sheet.addRow(values);
      row.eachCell((cell, colNumber) => {
        cell.border = THIN_BORDER;
        cell.font = { size: 10, color: { argb: TEXT_PRIMARY_ARGB } };
        cell.alignment = {
          vertical: "middle",
          horizontal: colNumber === 1 ? "left" : "center",
        };
      });
      row.getCell(c2StartCol).border = {
        ...THIN_BORDER,
        left: { style: "medium", color: { argb: BORDER_GROUP_ARGB } },
      };

      const colorArgbPorRango = (rango: RangoColorCalificacion): string | null => {
        if (rango === "ROJO") return ALERT_RED_ARGB;
        if (rango === "VERDE") return SUPPORT_GREEN_TEXT;
        if (rango === "AZUL") return BRAND_PRIMARY_ARGB;
        return null;
      };

      const applyGradeFont = (
        colIndex: number,
        nota: number | null | undefined
      ) => {
        const argb = colorArgbPorRango(obtenerRangoColorCalificacion(nota));
        if (argb) {
          row.getCell(colIndex).font = {
            bold: true,
            size: 10,
            color: { argb },
          };
        }
      };

      const applyIntermedioFont = (
        colIndex: number,
        intermedio: ValoracionIntermedia
      ) => {
        const argb = colorArgbPorRango(obtenerRangoColorIntermedio(intermedio));
        if (argb) {
          row.getCell(colIndex).font = {
            bold: true,
            size: 10,
            color: { argb },
          };
        }
      };

      const styleCuatrimestreCells = (
        contenidos: ContenidoGrilla[],
        res: typeof r1,
        startCol: number
      ) => {
        contenidos.forEach((c, idx) => {
          applyGradeFont(startCol + idx, al.notasPorContenido[c.id]);
        });
        const califCol = startCol + contenidos.length;
        applyGradeFont(califCol, res.calificacion);
        const intermedioCol = startCol + contenidos.length + 1;
        applyIntermedioFont(intermedioCol, res.intermedio);
        const promCol = startCol + contenidos.length + 2;
        applyGradeFont(promCol, res.promedioExacto);
        if (res.promedioExacto !== null) {
          row.getCell(promCol).numFmt = "0.00";
        }
      };

      styleCuatrimestreCells(contenidosC1, r1, c1StartCol);
      styleCuatrimestreCells(contenidosC2, r2, c2StartCol);
    }
  }

  sheet.getColumn(1).width = 28;
  for (let i = 0; i < contenidosC1.length; i++) {
    sheet.getColumn(c1StartCol + i).width = 22;
  }
  sheet.getColumn(c1StartCol + contenidosC1.length).width = 15;
  sheet.getColumn(c1StartCol + contenidosC1.length + 1).width = 14;
  sheet.getColumn(c1StartCol + contenidosC1.length + 2).width = 13;
  for (let i = 0; i < contenidosC2.length; i++) {
    sheet.getColumn(c2StartCol + i).width = 22;
  }
  sheet.getColumn(c2StartCol + contenidosC2.length).width = 15;
  sheet.getColumn(c2StartCol + contenidosC2.length + 1).width = 14;
  sheet.getColumn(c2StartCol + contenidosC2.length + 2).width = 13;
}

export async function generarExcelCurso(
  usuarioId: string,
  cursoId: string
): Promise<{ buffer: Buffer; filename: string } | null> {
  const [informe, grillaC1, grillaC2, calificaciones] = await Promise.all([
    obtenerInformeFinalCurso(usuarioId, cursoId),
    obtenerGrillaAusencias(usuarioId, cursoId, 1),
    obtenerGrillaAusencias(usuarioId, cursoId, 2),
    obtenerGrillaCalificaciones(usuarioId, cursoId),
  ]);

  if (!informe || !grillaC1 || !grillaC2 || !calificaciones) {
    return null;
  }

  const { curso, filas } = informe;
  const fechaHoy = formatFechaArgentina(toIsoDate(new Date()));
  const tituloCurso = `${curso.anioEscolar} ${curso.division} · ${curso.materia} (${curso.institucionNombre} · Ciclo ${curso.cicloAnio})`;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Sin Planilla";
  workbook.created = new Date();

  // =========================================================================
  // HOJA 1: Informe Final
  // =========================================================================
  const wsInforme = workbook.addWorksheet("Informe Final", {
    views: [{ state: "frozen", ySplit: 5, xSplit: 2 }],
  });

  const titleRow = wsInforme.addRow([
    `Calificación ${curso.anioEscolar} ${curso.division} — ${curso.institucionNombre} (${curso.materia})`,
  ]);
  titleRow.font = { bold: true, size: 13, color: { argb: TEXT_PRIMARY_ARGB } };
  titleRow.height = 24;

  const meta1 = wsInforme.addRow([
    "ASIGNATURA",
    curso.materia,
    "DOCENTE",
    curso.docenteNombre || "—",
    "AÑO",
    curso.anioEscolar,
    "DIVISIÓN",
    curso.division,
  ]);
  const meta2 = wsInforme.addRow([
    "CLASES EFECT.",
    curso.clasesEfectivas,
    "CICLO",
    curso.cicloAnio,
    "PRECEPTOR/A",
    curso.preceptor || "—",
    "FECHA",
    fechaHoy,
  ]);
  for (const mRow of [meta1, meta2]) {
    mRow.eachCell((cell, col) => {
      cell.border = THIN_BORDER;
      cell.font = {
        bold: col % 2 === 1,
        size: 9,
        color: { argb: TEXT_PRIMARY_ARGB },
      };
      if (col % 2 === 1) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: BRAND_BG_ARGB },
        };
      }
    });
  }

  wsInforme.addRow([]);

  const informeHead = wsInforme.addRow([
    "DNI",
    "ESTUDIANTES",
    "1° INF. INTERM",
    "1° CUATRIM",
    "2° INF. INTERM",
    "2° CUATRIM",
    "INTEN 1° CUATRIM",
    "CALIF. FINAL",
    "DICIEMBRE",
    "FEBRERO",
    "TRAYECTORIA",
    "CALIF. DEF.",
    "INAS 1 CUAT",
    "INAS 2 CUAT",
    "% ASIST",
    "OBSERVACIONES",
  ]);
  styleHeaderRow(informeHead);
  informeHead.height = 30;
  informeHead.getCell(2).alignment = { vertical: "middle", horizontal: "left" };

  const numericNoteCols = [4, 6, 7, 8, 9, 10, 12];
  for (const f of filas) {
    const row = wsInforme.addRow([
      f.documento ?? "",
      `${f.apellido.toUpperCase()}, ${f.nombre}`,
      f.infInterm1,
      formatearNotaInforme(f.cuatrim1),
      f.infInterm2,
      formatearNotaInforme(f.cuatrim2),
      formatearIntenC1Informe(f.intenC1),
      formatearCalifFinalInforme(f.califFinal),
      f.aprobadoEnCursada ? "———" : formatearNotaInforme(f.diciembre),
      f.aprobadoEnCursada ? "———" : formatearNotaInforme(f.febrero),
      f.trayectoria,
      formatearNotaInforme(f.califDef),
      f.inasC1,
      f.inasC2,
      f.porcentajeAsistencia !== null ? `${f.porcentajeAsistencia}%` : "",
      f.observaciones,
    ]);

    row.eachCell((cell, col) => {
      cell.border = THIN_BORDER;
      cell.font = { size: 10, color: { argb: TEXT_PRIMARY_ARGB } };
      cell.alignment = {
        vertical: "middle",
        horizontal: col === 2 || col === 16 ? "left" : "center",
      };
    });

    const noteVals: Record<number, number | "CI" | null> = {
      4: f.cuatrim1,
      6: f.cuatrim2,
      7: f.intenC1,
      8: f.califFinal,
      9: f.aprobadoEnCursada ? null : f.diciembre,
      10: f.aprobadoEnCursada ? null : f.febrero,
      12: f.califDef,
    };
    for (const col of numericNoteCols) {
      const val = noteVals[col];
      if (col === 7 && typeof val === "number") {
        // Mismas reglas cromáticas de Calificaciones en INTEN 1° CUATRIM
        const argb =
          val < 4
            ? ALERT_RED_ARGB
            : val < 7
              ? "FF2F5D0A"
              : BRAND_PRIMARY_ARGB;
        row.getCell(col).font = {
          bold: true,
          size: 10,
          color: { argb },
        };
      } else if (val === "CI" || (typeof val === "number" && val < 7)) {
        row.getCell(col).font = {
          bold: true,
          size: 10,
          color: { argb: ALERT_RED_ARGB },
        };
      }
    }
  }

  wsInforme.columns = [
    { width: 13 },
    { width: 28 },
    { width: 12 },
    { width: 11 },
    { width: 12 },
    { width: 11 },
    { width: 13 },
    { width: 11 },
    { width: 11 },
    { width: 11 },
    { width: 14 },
    { width: 11 },
    { width: 11 },
    { width: 11 },
    { width: 10 },
    { width: 28 },
  ];

  // =========================================================================
  // HOJA 2: Asistencias (C1 a la izquierda y C2 a la derecha, sin repetir alumnos)
  // =========================================================================
  buildAsistenciasSheet(workbook, tituloCurso, grillaC1, grillaC2);

  // =========================================================================
  // HOJA 3: Calificaciones (C1 a la izquierda y C2 a la derecha, sin repetir alumnos)
  // =========================================================================
  buildCalificacionesSheet(
    workbook,
    tituloCurso,
    calificaciones.contenidosC1,
    calificaciones.contenidosC2,
    calificaciones.alumnos
  );

  const rawBuffer = await workbook.xlsx.writeBuffer();
  const buffer = Buffer.from(rawBuffer);
  const filename = `${sanitizeFilename(
    `${curso.anioEscolar}_${curso.division}_${curso.materia}_${curso.cicloAnio}`
  )}.xlsx`;

  return { buffer, filename };
}
