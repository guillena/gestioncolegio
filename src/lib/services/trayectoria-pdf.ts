import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  formatFechaArgentina,
  formatFechaCorta,
  obtenerHoyArgentinaIso,
} from "@/lib/domain/ciclo-lectivo";
import type { TrayectoriaCuatrimestre } from "@/lib/domain/trayectoria";
import {
  obtenerTrayectoriaAlumno,
  type TrayectoriaAlumnoDetalle,
} from "@/lib/services/trayectoria";

function sanitizeFilename(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 90);
}

function lastAutoTableFinalY(doc: jsPDF, fallback: number): number {
  return (
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? fallback
  );
}

function renderSeccionCuatrimestre(
  doc: jsPDF,
  numero: 1 | 2,
  data: TrayectoriaCuatrimestre,
  startY: number
): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = startY;
  if (y > pageHeight - 45) {
    doc.addPage();
    y = 16;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(10, 88, 168); // brand-primary #0A58A8
  doc.text(`${numero}.º Cuatrimestre`, 14, y);

  const califTexto =
    data.resumen.calificacion !== null
      ? `Calificación: ${data.resumen.calificacion.toFixed(2)}${
          data.resumen.intermedio ? ` (${data.resumen.intermedio})` : ""
        }`
      : "Calificación: —";
  const resumenConteos = `Adeuda: ${data.adeuda.length}  |  Desaprobó: ${data.desaprobo.length}  |  Aprobado: ${data.aprobado.length}  |  ${califTexto}`;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(resumenConteos, 14, y + 5.5);
  y += 9;

  if (data.totalContenidos === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("Sin contenidos cargados en este cuatrimestre.", 14, y + 3);
    return y + 11;
  }

  const rows: (string | { content: string; styles?: Record<string, unknown> })[][] = [];

  for (const item of data.adeuda) {
    rows.push([
      {
        content: "Adeuda",
        styles: {
          textColor: [146, 64, 14],
          fillColor: [254, 243, 199],
          fontStyle: "bold",
        },
      },
      item.nombre,
      `U.${item.unidadRomano}`,
      item.tipoActividadNombre,
      formatFechaCorta(item.fechaIso),
      "Sin calificar",
    ]);
  }

  for (const item of data.desaprobo) {
    const esRojo = item.rangoColor === "ROJO";
    rows.push([
      {
        content: "Desaprobó",
        styles: {
          textColor: esRojo ? [153, 27, 27] : [47, 93, 10],
          fillColor: esRojo ? [253, 236, 236] : [236, 249, 223],
          fontStyle: "bold",
        },
      },
      item.nombre,
      `U.${item.unidadRomano}`,
      item.tipoActividadNombre,
      formatFechaCorta(item.fechaIso),
      {
        content: item.nota !== null ? item.nota.toFixed(2) : "—",
        styles: {
          textColor: esRojo ? [153, 27, 27] : [47, 93, 10],
          fontStyle: "bold",
          halign: "right",
        },
      },
    ]);
  }

  for (const item of data.aprobado) {
    rows.push([
      {
        content: "Aprobado",
        styles: {
          textColor: [10, 88, 168],
          fillColor: [230, 240, 250],
          fontStyle: "bold",
        },
      },
      item.nombre,
      `U.${item.unidadRomano}`,
      item.tipoActividadNombre,
      formatFechaCorta(item.fechaIso),
      {
        content: item.nota !== null ? item.nota.toFixed(2) : "—",
        styles: {
          textColor: [10, 88, 168],
          fontStyle: "bold",
          halign: "right",
        },
      },
    ]);
  }

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Estado", "Contenido", "Unidad", "Tipo de actividad", "Fecha", "Nota"]],
    body: rows,
    styles: {
      font: "helvetica",
      fontSize: 8.5,
      cellPadding: 2.3,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [233, 238, 244],
      textColor: [15, 23, 42],
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: 24 },
      2: { cellWidth: 16, halign: "center" },
      3: { cellWidth: 34 },
      4: { cellWidth: 18, halign: "center" },
      5: { cellWidth: 24, halign: "right" },
    },
  });

  return lastAutoTableFinalY(doc, y + 20) + 10;
}

export function construirBufferPdfTrayectoria(
  detalle: TrayectoriaAlumnoDetalle,
  fechaEmisionIso: string = obtenerHoyArgentinaIso()
): { buffer: Buffer; filename: string } {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const nombreAlumno = `${detalle.alumno.apellido}, ${detalle.alumno.nombre}`;

  // Encabezado institucional + alumno
  doc.setFillColor(233, 238, 244);
  doc.roundedRect(14, 12, 182, 26, 2.5, 2.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(`Trayectoria — ${nombreAlumno}`, 18, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Curso: ${detalle.curso.etiqueta}   |   Año lectivo: Ciclo ${detalle.curso.cicloAnio}   |   Colegio: ${detalle.curso.institucionNombre}`,
    18,
    27
  );

  const lineaExtra = [
    detalle.alumno.documento ? `DNI: ${detalle.alumno.documento}` : null,
    `Emitido: ${formatFechaArgentina(fechaEmisionIso)}`,
  ]
    .filter(Boolean)
    .join("   |   ");
  doc.setFontSize(8.5);
  doc.text(lineaExtra, 18, 33.5);

  let nextY = 46;
  nextY = renderSeccionCuatrimestre(doc, 1, detalle.cuatrimestre1, nextY);
  renderSeccionCuatrimestre(doc, 2, detalle.cuatrimestre2, nextY);

  const arrayBuffer = doc.output("arraybuffer");
  const buffer = Buffer.from(arrayBuffer);

  const slugAlumno = sanitizeFilename(
    `${detalle.alumno.apellido}_${detalle.alumno.nombre}`
  );
  const slugCurso = sanitizeFilename(detalle.curso.etiqueta);
  const filename = `trayectoria_${slugAlumno}_${slugCurso}_${detalle.curso.cicloAnio}.pdf`;

  return { buffer, filename };
}

export async function generarPdfTrayectoriaAlumno(
  usuarioId: string,
  cursoId: string,
  alumnoId: string
): Promise<{ buffer: Buffer; filename: string } | null> {
  const detalle = await obtenerTrayectoriaAlumno(usuarioId, cursoId, alumnoId);
  if (!detalle) return null;
  return construirBufferPdfTrayectoria(detalle);
}
