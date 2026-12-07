import ExcelJS from "exceljs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertCursoOwnership } from "@/lib/services/ownership";

export interface FilaImportacionAlumno {
  filaExcel: number;
  apellido: string;
  nombre: string;
  documento: string;
  duplicado: boolean;
  duplicadoArchivado?: boolean;
  error: string | null;
  incluir: boolean;
}

export interface PreviewImportacionResult {
  ok: boolean;
  sheetNames: string[];
  selectedSheet: string;
  filas: FilaImportacionAlumno[];
  cursosDetectados?: string[];
  error?: string;
}

const importarAlumnosPayloadSchema = z.object({
  alumnos: z
    .array(
      z.object({
        apellido: z.string().trim().min(1, "El apellido es obligatorio"),
        nombre: z.string().trim().min(1, "El nombre es obligatorio"),
        documento: z
          .string()
          .trim()
          .optional()
          .nullable()
          .transform((v) => (v ? v : undefined)),
      })
    )
    .min(1, "Debe seleccionar al menos un alumno para importar"),
});

function normalizarTexto(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function normalizarDni(value: string | null | undefined): string {
  if (!value) return "";
  return value.replace(/[^0-9a-zA-Z]/g, "").toLowerCase();
}

function cellToString(val: ExcelJS.CellValue): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" || typeof val === "boolean") return String(val).trim();
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  if (typeof val === "object") {
    if ("richText" in val && Array.isArray(val.richText)) {
      return val.richText.map((r) => r.text).join("").trim();
    }
    if ("result" in val && val.result !== undefined && val.result !== null) {
      return String(val.result).trim();
    }
    if ("text" in val && typeof val.text === "string") {
      return val.text.trim();
    }
  }
  return "";
}

function splitNombreCompleto(raw: string): { apellido: string; nombre: string } {
  const clean = raw.replace(/\s+/g, " ").trim();
  if (!clean) return { apellido: "", nombre: "" };
  if (clean.includes(",")) {
    const [ap, ...rest] = clean.split(",");
    return {
      apellido: ap.trim(),
      nombre: rest.join(",").trim(),
    };
  }
  const parts = clean.split(" ");
  if (parts.length === 1) {
    return { apellido: parts[0], nombre: "" };
  }
  return {
    apellido: parts[0],
    nombre: parts.slice(1).join(" "),
  };
}

interface DetectedColumns {
  headerRowNumber: number;
  apellidoCol: number | null;
  nombreCol: number | null;
  completoCol: number | null;
  dniCol: number | null;
  cursoCols: number[];
}

function detectColumns(sheet: ExcelJS.Worksheet): DetectedColumns | null {
  const maxScan = Math.min(10, sheet.rowCount);
  for (let r = 1; r <= maxScan; r++) {
    const row = sheet.getRow(r);
    let apellidoCol: number | null = null;
    let nombreCol: number | null = null;
    let completoCol: number | null = null;
    let dniCol: number | null = null;
    const cursoCols: number[] = [];

    row.eachCell((cell, colNumber) => {
      const text = normalizarTexto(cellToString(cell.value));
      if (!text) return;

      if (text === "apellido" || text === "apellidos") {
        apellidoCol = colNumber;
      } else if (text === "nombre" || text === "nombres") {
        nombreCol = colNumber;
      } else if (
        text === "alumno" ||
        text === "alumnos" ||
        text === "estudiante" ||
        text === "estudiantes" ||
        text === "apellido y nombre" ||
        text === "nombre y apellido"
      ) {
        completoCol = colNumber;
      } else if (
        text === "dni" ||
        text === "documento" ||
        text === "nro documento" ||
        text === "num documento" ||
        text === "n documento"
      ) {
        dniCol = colNumber;
      } else if (
        text === "curso" ||
        text === "division" ||
        text === "curso y division" ||
        text === "anio y division" ||
        text === "grado"
      ) {
        cursoCols.push(colNumber);
      }
    });

    if ((apellidoCol !== null && nombreCol !== null) || completoCol !== null) {
      return {
        headerRowNumber: r,
        apellidoCol,
        nombreCol,
        completoCol,
        dniCol,
        cursoCols,
      };
    }
  }
  return null;
}

export async function previsualizarImportacionAlumnos(
  usuarioId: string,
  cursoId: string,
  buffer: Buffer,
  requestedSheetName?: string
): Promise<PreviewImportacionResult> {
  await assertCursoOwnership(cursoId, usuarioId);

  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
  } catch {
    return {
      ok: false,
      sheetNames: [],
      selectedSheet: "",
      filas: [],
      error: "No se pudo leer el archivo Excel. Verificá que sea un archivo .xlsx válido.",
    };
  }

  const sheetNames = workbook.worksheets.map((w) => w.name);
  if (sheetNames.length === 0) {
    return {
      ok: false,
      sheetNames: [],
      selectedSheet: "",
      filas: [],
      error: "El archivo Excel no contiene hojas.",
    };
  }

  const selectedSheet =
    requestedSheetName && sheetNames.includes(requestedSheetName)
      ? requestedSheetName
      : sheetNames[0];

  const sheet = workbook.getWorksheet(selectedSheet)!;
  const cols = detectColumns(sheet);

  if (!cols) {
    return {
      ok: false,
      sheetNames,
      selectedSheet,
      filas: [],
      error:
        'No se encontraron columnas reconocibles. Usá encabezados "Apellido" y "Nombre" (y opcional "DNI"), o una columna "Estudiante" / "Alumno" con formato "APELLIDO, Nombre".',
    };
  }

  // Validar que no haya más de un curso mezclado en la hoja
  if (cols.cursoCols.length > 0) {
    const cursosMap = new Map<string, string>();
    for (let r = cols.headerRowNumber + 1; r <= sheet.rowCount; r++) {
      const row = sheet.getRow(r);
      const parts = cols.cursoCols
        .map((c) => cellToString(row.getCell(c).value))
        .filter(Boolean);
      if (parts.length === 0) continue;
      const label = parts.join(" ");
      const key = normalizarTexto(label);
      if (key && !cursosMap.has(key)) {
        cursosMap.set(key, label);
      }
    }
    if (cursosMap.size > 1) {
      const cursosDetectados = Array.from(cursosMap.values());
      return {
        ok: false,
        sheetNames,
        selectedSheet,
        filas: [],
        cursosDetectados,
        error: `La hoja "${selectedSheet}" contiene más de un curso (${cursosDetectados.join(
          ", "
        )}). Cada hoja debe contener alumnos de un solo curso.`,
      };
    }
  }

  // Alumnos existentes en el curso (activos y archivados) para detectar duplicados
  const existentes = await prisma.alumno.findMany({
    where: { cursoId },
    select: { apellido: true, nombre: true, documento: true, archivadoAt: true },
  });
  const dnisExistentes = new Map<string, { archivado: boolean }>();
  const nombresExistentes = new Map<string, { archivado: boolean }>();
  for (const e of existentes) {
    const isArchivado = e.archivadoAt !== null;
    const d = normalizarDni(e.documento);
    if (d) {
      const prev = dnisExistentes.get(d);
      // Si hay uno activo y otro archivado, priorizamos activo (archivado: false)
      dnisExistentes.set(d, {
        archivado: prev ? prev.archivado && isArchivado : isArchivado,
      });
    }
    const nk = `${normalizarTexto(e.apellido)}|${normalizarTexto(e.nombre)}`;
    const prevName = nombresExistentes.get(nk);
    nombresExistentes.set(nk, {
      archivado: prevName ? prevName.archivado && isArchivado : isArchivado,
    });
  }

  const filas: FilaImportacionAlumno[] = [];
  for (let r = cols.headerRowNumber + 1; r <= sheet.rowCount; r++) {
    const row = sheet.getRow(r);
    let apellido = "";
    let nombre = "";

    if (cols.apellidoCol !== null && cols.nombreCol !== null) {
      apellido = cellToString(row.getCell(cols.apellidoCol).value);
      nombre = cellToString(row.getCell(cols.nombreCol).value);
    } else if (cols.completoCol !== null) {
      const raw = cellToString(row.getCell(cols.completoCol).value);
      const parsed = splitNombreCompleto(raw);
      apellido = parsed.apellido;
      nombre = parsed.nombre;
    }

    const documento =
      cols.dniCol !== null ? cellToString(row.getCell(cols.dniCol).value) : "";

    // Ignorar filas completamente vacías
    if (!apellido && !nombre && !documento) continue;

    let error: string | null = null;
    if (!apellido && !nombre) error = "Falta apellido y nombre";
    else if (!apellido) error = "Falta apellido";
    else if (!nombre) error = "Falta nombre";

    const dniNorm = normalizarDni(documento);
    const nameKey =
      apellido && nombre
        ? `${normalizarTexto(apellido)}|${normalizarTexto(nombre)}`
        : "";

    const dniMatch = dniNorm !== "" ? dnisExistentes.get(dniNorm) : undefined;
    const nameMatch = nameKey !== "" ? nombresExistentes.get(nameKey) : undefined;
    const duplicado = Boolean(dniMatch || nameMatch);
    const duplicadoArchivado =
      duplicado &&
      Boolean(
        (dniMatch ? dniMatch.archivado : true) &&
          (nameMatch ? nameMatch.archivado : true)
      );

    filas.push({
      filaExcel: r,
      apellido,
      nombre,
      documento,
      duplicado,
      duplicadoArchivado,
      error,
      incluir: !duplicado && error === null,
    });
  }

  if (filas.length === 0) {
    return {
      ok: false,
      sheetNames,
      selectedSheet,
      filas: [],
      error: `La hoja "${selectedSheet}" no contiene filas de alumnos para importar.`,
    };
  }

  return {
    ok: true,
    sheetNames,
    selectedSheet,
    filas,
  };
}

export async function confirmarImportacionAlumnos(
  usuarioId: string,
  cursoId: string,
  input: unknown
) {
  await assertCursoOwnership(cursoId, usuarioId);
  const { alumnos } = importarAlumnosPayloadSchema.parse(input);

  const created = await prisma.$transaction(
    alumnos.map((al) =>
      prisma.alumno.create({
        data: {
          cursoId,
          apellido: al.apellido,
          nombre: al.nombre,
          documento: al.documento,
        },
      })
    )
  );

  return {
    importados: created.length,
    alumnos: created,
  };
}

export async function generarPlantillaAlumnosExcel(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Sin Planilla";
  const ws = wb.addWorksheet("Alumnos");

  const header = ws.addRow(["Apellido", "Nombre", "DNI"]);
  header.height = 24;
  header.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0A58A8" },
    };
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
    cell.alignment = { vertical: "middle", horizontal: "left" };
  });

  ws.addRow(["Gómez", "María", "52194420"]);
  ws.addRow(["Pérez", "Lucas", "51882120"]);

  ws.columns = [{ width: 22 }, { width: 22 }, { width: 16 }];

  const raw = await wb.xlsx.writeBuffer();
  return Buffer.from(raw);
}
