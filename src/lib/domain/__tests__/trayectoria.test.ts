import { describe, expect, it } from "vitest";
import {
  construirTrayectoriaCuatrimestre,
  filtrarAlumnosTrayectoria,
} from "@/lib/domain/trayectoria";

describe("trayectoria domain", () => {
  it("clasifica todos los contenidos del cuatrimestre (incluidos futuros) en adeuda, desaprobo (<7) y aprobado (>=7) ordenados por fecha", () => {
    const res = construirTrayectoriaCuatrimestre({
      contenidos: [
        {
          id: "c3",
          nombre: "Evaluación Futura",
          fechaIso: "2099-06-20",
          unidadRomano: "II",
          tipoActividadNombre: "Evaluación",
        },
        {
          id: "c1",
          nombre: "TP Coordenadas",
          fechaIso: "2026-04-10",
          unidadRomano: "I",
          tipoActividadNombre: "TP individual",
        },
        {
          id: "c2",
          nombre: "Lección Climas",
          fechaIso: "2026-05-05",
          unidadRomano: "I",
          tipoActividadNombre: "Lección",
        },
        {
          id: "c4",
          nombre: "Evaluación Unidad I",
          fechaIso: "2026-05-15",
          unidadRomano: "I",
          tipoActividadNombre: "Evaluación",
        },
      ],
      notasPorContenido: {
        c1: 8.5,
        c2: 5.25,
      },
    });

    expect(res.totalContenidos).toBe(4);
    expect(res.adeuda.map((i) => i.nombre)).toEqual([
      "Evaluación Unidad I",
      "Evaluación Futura",
    ]);
    expect(res.desaprobo).toHaveLength(1);
    expect(res.desaprobo[0]).toMatchObject({
      nombre: "Lección Climas",
      nota: 5.25,
      rangoColor: "VERDE",
    });
    expect(res.aprobado).toHaveLength(1);
    expect(res.aprobado[0]).toMatchObject({
      nombre: "TP Coordenadas",
      nota: 8.5,
      rangoColor: "AZUL",
    });
    expect(res.resumen.contenidosEvaluados).toBe(2);
    expect(res.resumen.intermedio).toBe("TED");
  });

  it("filtra alumnos por apellido, nombre o DNI ignorando tildes y respetando ciclo y colegio", () => {
    const alumnos = [
      {
        alumnoId: "a1",
        apellido: "Pérez",
        nombre: "Sofía",
        documento: "48111222",
        cursoId: "cur1",
        cursoEtiqueta: "2° A — Geografía",
        cicloLectivoId: "cic2026",
        cicloAnio: 2026,
        institucionId: "inst1",
        institucionNombre: "EES N.º 12",
      },
      {
        alumnoId: "a2",
        apellido: "Gómez",
        nombre: "Juan",
        documento: "49333444",
        cursoId: "cur2",
        cursoEtiqueta: "3° B — Historia",
        cicloLectivoId: "cic2025",
        cicloAnio: 2025,
        institucionId: "inst2",
        institucionNombre: "Colegio Sur",
      },
    ];

    expect(
      filtrarAlumnosTrayectoria({ alumnos, query: "perez sofia" })
    ).toHaveLength(1);
    expect(
      filtrarAlumnosTrayectoria({ alumnos, query: "49333" })
    ).toHaveLength(1);
    expect(
      filtrarAlumnosTrayectoria({
        alumnos,
        query: "",
        cicloLectivoId: "cic2026",
      })
    ).toHaveLength(1);
    expect(
      filtrarAlumnosTrayectoria({
        alumnos,
        query: "",
        institucionId: "inst2",
      })
    ).toHaveLength(1);
  });
});
