import { NextRequest, NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getServerSession } from "@/lib/auth-server";
import { obtenerRangoColorCalificacion } from "@/lib/domain/calificaciones";
import { formatFechaArgentina, toIsoDate } from "@/lib/domain/ciclo-lectivo";
import {
  formatearCalifFinalInforme,
  formatearIntenC1Informe,
  formatearNotaInforme,
} from "@/lib/domain/informe-final";
import { obtenerInformeFinalCurso } from "@/lib/services/final-report";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ cursoId: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { cursoId } = await context.params;
  const informe = await obtenerInformeFinalCurso(session.uid, cursoId);
  if (!informe) {
    return NextResponse.json({ error: "Curso no encontrado" }, { status: 404 });
  }

  const fechaParam = request.nextUrl.searchParams.get("fecha");
  const fechaIso =
    fechaParam && /^\d{4}-\d{2}-\d{2}$/.test(fechaParam)
      ? fechaParam
      : toIsoDate(new Date());
  const fechaFormateada = formatFechaArgentina(fechaIso);

  const { curso, filas } = informe;
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Título superior
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Calificación ${curso.anioEscolar} ${curso.division} — ${curso.institucionNombre}`,
    10,
    12
  );
  doc.setFontSize(10);
  doc.text(curso.materia, 287, 12, { align: "right" });

  // Encabezado de metadatos (estilo planilla oficial)
  autoTable(doc, {
    startY: 16,
    margin: { left: 10, right: 10 },
    theme: "grid",
    styles: {
      fontSize: 7.5,
      cellPadding: 1.5,
      textColor: [15, 23, 42],
      lineColor: [100, 116, 139],
      lineWidth: 0.2,
    },
    body: [
      [
        { content: "ASIGNATURA", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: curso.materia, styles: { fontStyle: "bold" } },
        { content: "DOCENTE", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: curso.docenteNombre || "—" },
        { content: "AÑO", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: curso.anioEscolar },
        { content: "DIVISIÓN", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: curso.division },
        { content: "CLASES EFECT.", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: String(curso.clasesEfectivas) },
        { content: "CICLO", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: String(curso.cicloAnio) },
        { content: "PRECEPTOR/A", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: curso.preceptor || "—" },
        { content: "FECHA", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: fechaFormateada },
      ],
    ],
  });

  const head = [
    [
      "DNI",
      "ESTUDIANTES",
      "1° INF.\nINTERM",
      "1°\nCUATRIM",
      "2° INF.\nINTERM",
      "2°\nCUATRIM",
      "INTEN 1°\nCUATRIM",
      "CALIF.\nFINAL",
      "DICIEMBRE",
      "FEBRERO",
      "TRAYECTORIA",
      "CALIF.\nDEF.",
      "INAS 1\nCUAT",
      "INAS 2\nCUAT",
      "%\nASIST",
      "OBSERVACIONES",
    ],
  ];

  const body = filas.map((f) => [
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
    String(f.inasC1),
    String(f.inasC2),
    f.porcentajeAsistencia !== null ? `${f.porcentajeAsistencia}%` : "",
    f.observaciones,
  ]);

  const startY =
    ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 24) + 2;

  autoTable(doc, {
    startY,
    margin: { left: 10, right: 10 },
    head,
    body,
    theme: "grid",
    headStyles: {
      fillColor: [226, 232, 240],
      textColor: [15, 23, 42],
      fontStyle: "bold",
      fontSize: 6.5,
      halign: "center",
      valign: "middle",
    },
    styles: {
      fontSize: 7,
      cellPadding: 1.4,
      textColor: [15, 23, 42],
      lineColor: [148, 163, 184],
      lineWidth: 0.2,
      halign: "center",
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: 18 },
      1: { cellWidth: 42, halign: "left" },
      15: { cellWidth: 32, halign: "left" },
    },
    didParseCell: (data) => {
      if (data.section !== "body") return;
      const fila = filas[data.row.index];
      if (!fila) return;

      // Resaltar en rojo las notas < 7
      const checkRed = (val: number | null) => {
        if (val !== null && val < 7) {
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fontStyle = "bold";
        }
      };

      if (data.column.index === 2 && fila.infInterm1 === "TED") {
        data.cell.styles.textColor = [185, 28, 28];
        data.cell.styles.fontStyle = "bold";
      }
      if (data.column.index === 3) checkRed(fila.cuatrim1);
      if (data.column.index === 4 && fila.infInterm2 === "TED") {
        data.cell.styles.textColor = [185, 28, 28];
        data.cell.styles.fontStyle = "bold";
      }
      if (data.column.index === 5) checkRed(fila.cuatrim2);
      if (data.column.index === 6) {
        if (fila.intenC1 === "CI") {
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fontStyle = "bold";
        } else if (typeof fila.intenC1 === "number") {
          const rango = obtenerRangoColorCalificacion(fila.intenC1);
          data.cell.styles.fontStyle = "bold";
          if (rango === "ROJO") data.cell.styles.textColor = [185, 28, 28];
          else if (rango === "VERDE") data.cell.styles.textColor = [47, 93, 10];
          else if (rango === "AZUL") data.cell.styles.textColor = [10, 88, 168];
        }
      }
      if (data.column.index === 7) {
        if (fila.califFinal === "CI") {
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fontStyle = "bold";
        } else {
          checkRed(fila.califFinal);
        }
      }
      if (data.column.index === 8 && !fila.aprobadoEnCursada) checkRed(fila.diciembre);
      if (data.column.index === 9 && !fila.aprobadoEnCursada) checkRed(fila.febrero);
      if (data.column.index === 11) checkRed(fila.califDef);
    },
  });

  // Espacio de firma del docente al pie
  const finalY =
    ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 150) + 14;
  const sigY = finalY > 192 ? 195 : finalY;
  doc.setDrawColor(71, 85, 105);
  doc.line(115, sigY, 185, sigY);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("Firma del Docente", 150, sigY + 4, { align: "center" });

  const pdfBuffer = Buffer.from(doc.output("arraybuffer"));
  const safeName = `Informe-Final-${curso.anioEscolar}-${curso.division}-${curso.materia}-${curso.cicloAnio}`
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/_+/g, "_");

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
