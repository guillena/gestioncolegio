import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  formatFechaArgentina,
  formatFechaCorta,
  nombreDiaSemana,
  toIsoDate,
} from "@/lib/domain/ciclo-lectivo";
import { MOTIVO_SIN_CLASE_META } from "@/lib/domain/dias-sin-clase";
import {
  obtenerGrillaAusencias,
  type GrillaAusenciasCurso,
} from "@/lib/services/attendance-tracking";
import { obtenerCursoDetalle } from "@/lib/services/institutions-and-cycles";

export const MAX_FECHAS_POR_TABLA = 20;

export interface OpcionesPdfAsistencias {
  cuatrimestre?: 1 | 2;
  fechaIso?: string;
}

function sanitizeFilename(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 90);
}

function chunkArray<T>(items: T[], size: number): T[][] {
  if (items.length === 0) return [[]];
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function lastAutoTableFinalY(doc: jsPDF, fallback: number): number {
  return (
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? fallback
  );
}

export async function generarPdfAsistenciasCurso(
  usuarioId: string,
  cursoId: string,
  opciones?: OpcionesPdfAsistencias
): Promise<{ buffer: Buffer; filename: string } | null> {
  const cuatrimestres: (1 | 2)[] = opciones?.cuatrimestre
    ? [opciones.cuatrimestre]
    : [1, 2];

  const curso = await obtenerCursoDetalle(usuarioId, cursoId);
  if (!curso) return null;

  const grillas = await Promise.all(
    cuatrimestres.map((c) => obtenerGrillaAusencias(usuarioId, cursoId, c))
  );
  if (grillas.some((g) => g === null)) return null;

  const fechaEmisionIso =
    opciones?.fechaIso && /^\d{4}-\d{2}-\d{2}$/.test(opciones.fechaIso)
      ? opciones.fechaIso
      : toIsoDate(new Date());
  const fechaFormateada = formatFechaArgentina(fechaEmisionIso);

  const docenteNombre = curso.docente
    ? `${curso.docente.apellido}, ${curso.docente.nombre}`
    : "Sin asignar";

  const horariosTexto =
    curso.horarios.length > 0
      ? curso.horarios
          .map(
            (h) => `${nombreDiaSemana(h.diaSemana)} ${h.horaInicio}-${h.horaFin}`
          )
          .join(" · ")
      : "Sin horarios configurados";

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  let isFirstPage = true;

  const renderHeader = (
    grilla: GrillaAusenciasCurso,
    tramoIdx: number,
    totalTramos: number
  ) => {
    const cuatLabel =
      grilla.cuatrimestre === 1 ? "1.º Cuatrimestre" : "2.º Cuatrimestre";
    const tramoSuffix =
      totalTramos > 1 ? ` (Tramo ${tramoIdx + 1}/${totalTramos})` : "";

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `Planilla de Asistencias — ${curso.anioEscolar} ${curso.division} · ${curso.institucion.nombre}`,
      10,
      12
    );
    doc.setFontSize(10);
    doc.setTextColor(10, 88, 168);
    doc.text(`${cuatLabel}${tramoSuffix}`, 287, 12, { align: "right" });

    autoTable(doc, {
      startY: 15,
      margin: { left: 10, right: 10 },
      tableWidth: 277,
      theme: "grid",
      styles: {
        fontSize: 7.5,
        cellPadding: 1.4,
        overflow: "linebreak",
        textColor: [15, 23, 42],
        lineColor: [148, 163, 184],
        lineWidth: 0.2,
      },
      body: [
        [
          {
            content: "ASIGNATURA",
            styles: { fontStyle: "bold", fillColor: [233, 238, 244] },
          },
          { content: curso.materia, styles: { fontStyle: "bold" } },
          {
            content: "DOCENTE",
            styles: { fontStyle: "bold", fillColor: [233, 238, 244] },
          },
          { content: docenteNombre },
          {
            content: "AÑO / DIV.",
            styles: { fontStyle: "bold", fillColor: [233, 238, 244] },
          },
          { content: `${curso.anioEscolar} ${curso.division}` },
          {
            content: "CICLO",
            styles: { fontStyle: "bold", fillColor: [233, 238, 244] },
          },
          { content: String(curso.cicloLectivo.anio) },
        ],
        [
          {
            content: "CUATRIMESTRE",
            styles: { fontStyle: "bold", fillColor: [233, 238, 244] },
          },
          { content: `${cuatLabel}${tramoSuffix}` },
          {
            content: "CLASES EFECT.",
            styles: { fontStyle: "bold", fillColor: [233, 238, 244] },
          },
          { content: String(grilla.clasesEfectivas) },
          {
            content: "HORARIOS",
            styles: { fontStyle: "bold", fillColor: [233, 238, 244] },
          },
          { content: horariosTexto },
          {
            content: "FECHA",
            styles: { fontStyle: "bold", fillColor: [233, 238, 244] },
          },
          { content: fechaFormateada },
        ],
      ],
    });
  };

  for (const grilla of grillas as GrillaAusenciasCurso[]) {
    const tramosFechas = chunkArray(grilla.fechas, MAX_FECHAS_POR_TABLA);

    tramosFechas.forEach((fechasBloque, tramoIdx) => {
      if (!isFirstPage) {
        doc.addPage();
      }
      isFirstPage = false;

      const isLastTramo = tramoIdx === tramosFechas.length - 1;
      renderHeader(grilla, tramoIdx, tramosFechas.length);

      const startY = lastAutoTableFinalY(doc, 28) + 3;

      if (fechasBloque.length === 0) {
        const emptyHead = [["ESTUDIANTES", "ESTADO DE CURSADA", "AUS.", "JUST.", "TAR."]];
        const emptyBody =
          grilla.alumnos.length === 0
            ? [["Sin alumnos activos registrados", "Sin fechas de cursada configuradas", "0", "0", "0"]]
            : grilla.alumnos.map((al) => [
                `${al.apellido.toUpperCase()}, ${al.nombre}`,
                "Sin fechas de cursada configuradas en este cuatrimestre",
                "0",
                "0",
                "0",
              ]);

        autoTable(doc, {
          startY,
          margin: { left: 10, right: 10 },
          head: emptyHead,
          body: emptyBody,
          theme: "grid",
          headStyles: {
            fillColor: [10, 88, 168],
            textColor: [255, 255, 255],
            fontStyle: "bold",
            fontSize: 7,
            halign: "center",
          },
          styles: {
            fontSize: 7.5,
            cellPadding: 1.6,
            textColor: [15, 23, 42],
            lineColor: [203, 213, 225],
            lineWidth: 0.2,
            halign: "center",
          },
          columnStyles: {
            0: { cellWidth: 52, halign: "left" },
            1: { halign: "left" },
            2: { cellWidth: 14 },
            3: { cellWidth: 14 },
            4: { cellWidth: 14 },
          },
        });
      } else {
        const dateHeaders = fechasBloque.map((f) => {
          const sc = grilla.diasSinClase[f];
          return sc
            ? `${formatFechaCorta(f)}\n(${MOTIVO_SIN_CLASE_META[sc.motivo].shortLabel})`
            : formatFechaCorta(f);
        });

        const head = [
          isLastTramo
            ? ["ESTUDIANTES", ...dateHeaders, "AUS.", "JUST.", "TAR."]
            : ["ESTUDIANTES", ...dateHeaders],
        ];

        const body =
          grilla.alumnos.length === 0
            ? [
                isLastTramo
                  ? [
                      "Sin alumnos activos registrados",
                      ...fechasBloque.map(() => "—"),
                      "0",
                      "0",
                      "0",
                    ]
                  : [
                      "Sin alumnos activos registrados",
                      ...fechasBloque.map(() => "—"),
                    ],
              ]
            : grilla.alumnos.map((al) => {
                const celdasFechas = fechasBloque.map((f) => {
                  if (f in grilla.diasSinClase) return "—";
                  const tipo = al.porFecha[f];
                  if (tipo === "AUSENTE") return "A";
                  if (tipo === "JUSTIFICADA") return "J";
                  if (tipo === "TARDE") return "T";
                  return "";
                });
                return isLastTramo
                  ? [
                      `${al.apellido.toUpperCase()}, ${al.nombre}`,
                      ...celdasFechas,
                      String(al.totales.ausentes),
                      String(al.totales.justificadas),
                      String(al.totales.tardes),
                    ]
                  : [`${al.apellido.toUpperCase()}, ${al.nombre}`, ...celdasFechas];
              });

        const studentWidth = 42;
        const totalColWidth = 8.5;
        const usableTableWidth = 275;
        const availableForDates = isLastTramo
          ? usableTableWidth - studentWidth - totalColWidth * 3
          : usableTableWidth - studentWidth;
        const dateColWidth = Math.min(
          15.5,
          Math.floor((availableForDates / fechasBloque.length) * 10) / 10
        );

        const columnStyles: Record<
          number,
          {
            cellWidth?: number;
            minCellWidth?: number;
            halign?: "left" | "center" | "right";
            fontStyle?: "bold";
          }
        > = {
          0: { minCellWidth: studentWidth, halign: "left" },
        };
        fechasBloque.forEach((_, idx) => {
          columnStyles[1 + idx] = { cellWidth: dateColWidth, halign: "center" };
        });
        if (isLastTramo) {
          const baseTot = 1 + fechasBloque.length;
          columnStyles[baseTot] = { cellWidth: totalColWidth, halign: "center", fontStyle: "bold" };
          columnStyles[baseTot + 1] = { cellWidth: totalColWidth, halign: "center", fontStyle: "bold" };
          columnStyles[baseTot + 2] = { cellWidth: totalColWidth, halign: "center", fontStyle: "bold" };
        }

        autoTable(doc, {
          startY,
          margin: { left: 10, right: 10 },
          head,
          body,
          theme: "grid",
          headStyles: {
            fillColor: [10, 88, 168],
            textColor: [255, 255, 255],
            fontStyle: "bold",
            fontSize: 6.5,
            cellPadding: 1.2,
            halign: "center",
            valign: "middle",
          },
          styles: {
            fontSize: 7,
            cellPadding: 1.3,
            textColor: [15, 23, 42],
            lineColor: [148, 163, 184],
            lineWidth: 0.2,
            halign: "center",
            valign: "middle",
          },
          columnStyles,
          didParseCell: (data) => {
            const colIdx = data.column.index;
            const fechaIdx = colIdx - 1;
            const isDateCol = fechaIdx >= 0 && fechaIdx < fechasBloque.length;

            if (data.section === "head" && isDateCol) {
              const fechaIso = fechasBloque[fechaIdx];
              if (fechaIso in grilla.diasSinClase) {
                data.cell.styles.fillColor = [71, 85, 105];
              }
              return;
            }

            if (data.section !== "body") return;
            if (grilla.alumnos.length === 0) {
              data.cell.styles.textColor = [100, 116, 139];
              return;
            }

            if (isDateCol) {
              const fechaIso = fechasBloque[fechaIdx];
              if (fechaIso in grilla.diasSinClase) {
                data.cell.styles.fillColor = [226, 232, 240];
                data.cell.styles.textColor = [100, 116, 139];
                return;
              }
              const fila = grilla.alumnos[data.row.index];
              const tipo = fila?.porFecha[fechaIso];
              if (tipo === "AUSENTE") {
                data.cell.styles.fillColor = [253, 236, 236];
                data.cell.styles.textColor = [153, 27, 27];
                data.cell.styles.fontStyle = "bold";
              } else if (tipo === "JUSTIFICADA") {
                data.cell.styles.fillColor = [230, 240, 250];
                data.cell.styles.textColor = [10, 88, 168];
                data.cell.styles.fontStyle = "bold";
              } else if (tipo === "TARDE") {
                data.cell.styles.fillColor = [254, 243, 199];
                data.cell.styles.textColor = [146, 64, 14];
                data.cell.styles.fontStyle = "bold";
              }
              return;
            }

            if (isLastTramo && colIdx === 1 + fechasBloque.length) {
              const fila = grilla.alumnos[data.row.index];
              if (fila && fila.totales.ausentes > 0) {
                data.cell.styles.textColor = [153, 27, 27];
              }
            }
          },
        });
      }

      if (isLastTramo) {
        let cursorY = lastAutoTableFinalY(doc, 140) + 4;
        if (cursorY > 186) {
          doc.addPage();
          cursorY = 16;
        }

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(71, 85, 105);
        doc.text(
          "Referencias: A = Ausente · J = Justificada · T = Tarde · Celda vacía = Presente · — = Día sin clase",
          10,
          cursorY
        );
        cursorY += 4;

        const sinClaseFechas = Object.keys(grilla.diasSinClase).sort();
        if (sinClaseFechas.length > 0) {
          const detalleSinClase = sinClaseFechas
            .map((f) => {
              const info = grilla.diasSinClase[f];
              const obs = info.observacion ? `: ${info.observacion}` : "";
              return `${formatFechaCorta(f)} (${MOTIVO_SIN_CLASE_META[info.motivo].label}${obs})`;
            })
            .join(" · ");
          const lines = doc.splitTextToSize(
            `Días sin clase registrados: ${detalleSinClase}`,
            277
          ) as string[];
          doc.text(lines, 10, cursorY);
          cursorY += lines.length * 3.5 + 2;
        }

        const sigY = cursorY + 8 > 196 ? 196 : cursorY + 8;
        doc.setDrawColor(71, 85, 105);
        doc.line(115, sigY, 185, sigY);
        doc.setFontSize(8);
        doc.text("Firma del Docente", 150, sigY + 4, { align: "center" });
      }
    });
  }

  const pdfBuffer = Buffer.from(doc.output("arraybuffer"));
  const suffixCuat = opciones?.cuatrimestre ? `_C${opciones.cuatrimestre}` : "";
  const filename = `${sanitizeFilename(
    `Asistencias_${curso.anioEscolar}_${curso.division}_${curso.materia}_${curso.cicloLectivo.anio}${suffixCuat}`
  )}.pdf`;

  return { buffer: pdfBuffer, filename };
}
