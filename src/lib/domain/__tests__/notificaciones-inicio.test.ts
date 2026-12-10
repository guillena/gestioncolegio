import { describe, expect, it } from "vitest";
import {
  PREFERENCIAS_NOTIFICACIONES_DEFAULT,
  calcularNotificacionesInicio,
  calcularRachaAusentesActual,
} from "@/lib/domain/notificaciones-inicio";

describe("notificaciones-inicio domain", () => {
  it("calcula la racha actual de AUSENTE ignorando días sin clase y fechas futuras", () => {
    const fechas = [
      "2026-04-01",
      "2026-04-08",
      "2026-04-15", // feriado (día sin clase)
      "2026-04-22",
      "2026-04-29",
      "2026-05-06", // futura respecto de hoyIso
    ];

    const racha = calcularRachaAusentesActual({
      fechasCursadaIso: fechas,
      diasSinClaseIso: ["2026-04-15"],
      ausenciasPorFecha: {
        "2026-04-01": "AUSENTE",
        "2026-04-08": "AUSENTE",
        "2026-04-22": "AUSENTE",
        "2026-04-29": "AUSENTE",
      },
      hoyIso: "2026-04-30",
    });

    expect(racha).toBe(4);
  });

  it("corta la racha si la última clase efectiva fue presente, tarde o justificada", () => {
    const fechas = [
      "2026-04-01",
      "2026-04-08",
      "2026-04-15",
      "2026-04-22",
      "2026-04-29",
    ];

    expect(
      calcularRachaAusentesActual({
        fechasCursadaIso: fechas,
        diasSinClaseIso: [],
        ausenciasPorFecha: {
          "2026-04-01": "AUSENTE",
          "2026-04-08": "AUSENTE",
          "2026-04-15": "AUSENTE",
          "2026-04-22": "AUSENTE",
          // 2026-04-29 presente (sin registro)
        },
        hoyIso: "2026-04-30",
      })
    ).toBe(0);

    expect(
      calcularRachaAusentesActual({
        fechasCursadaIso: fechas,
        diasSinClaseIso: [],
        ausenciasPorFecha: {
          "2026-04-01": "AUSENTE",
          "2026-04-08": "AUSENTE",
          "2026-04-15": "AUSENTE",
          "2026-04-22": "JUSTIFICADA",
          "2026-04-29": "AUSENTE",
        },
        hoyIso: "2026-04-30",
      })
    ).toBe(1);
  });

  it("genera notificaciones de ausencias y calificaciones pendientes excluyendo archivados y contenidos futuros", () => {
    const notificaciones = calcularNotificacionesInicio({
      hoyIso: "2026-05-01",
      preferencias: PREFERENCIAS_NOTIFICACIONES_DEFAULT, // ausencias >= 4, calificaciones >= 3
      cursos: [
        {
          id: "curso-1",
          etiquetaCurso: "3° A — Matemática",
          institucionNombre: "Colegio Nacional",
          fechasCursadaIso: [
            "2026-04-07",
            "2026-04-14",
            "2026-04-21",
            "2026-04-28",
          ],
          diasSinClaseIso: [],
          contenidos: [
            { id: "c1", fechaIso: "2026-04-05" },
            { id: "c2", fechaIso: "2026-04-12" },
            { id: "c3", fechaIso: "2026-04-20" },
            { id: "c4-futuro", fechaIso: "2026-05-20" }, // futuro -> ignorado
          ],
          alumnos: [
            {
              id: "al-1",
              apellido: "Pérez",
              nombre: "Juan",
              archivado: false,
              ausenciasPorFecha: {
                "2026-04-07": "AUSENTE",
                "2026-04-14": "AUSENTE",
                "2026-04-21": "AUSENTE",
                "2026-04-28": "AUSENTE",
              },
              contenidosCalificadosIds: ["c1"], // faltan c2 y c3 (2 < 3 -> no alerta calif)
            },
            {
              id: "al-2",
              apellido: "Gómez",
              nombre: "Ana",
              archivado: false,
              ausenciasPorFecha: {},
              contenidosCalificadosIds: [], // faltan c1, c2, c3 (3 >= 3 -> alerta calif)
            },
            {
              id: "al-3-arch",
              apellido: "Archivado",
              nombre: "Luis",
              archivado: true,
              ausenciasPorFecha: {
                "2026-04-07": "AUSENTE",
                "2026-04-14": "AUSENTE",
                "2026-04-21": "AUSENTE",
                "2026-04-28": "AUSENTE",
              },
              contenidosCalificadosIds: [],
            },
          ],
        },
      ],
    });

    expect(notificaciones).toHaveLength(2);
    expect(notificaciones[0]).toMatchObject({
      tipo: "AUSENCIAS_CONSECUTIVAS",
      alumnoNombreCompleto: "Pérez, Juan",
      cantidad: 4,
      href: "/cursos/curso-1/asistencias",
    });
    expect(notificaciones[1]).toMatchObject({
      tipo: "CALIFICACIONES_PENDIENTES",
      alumnoNombreCompleto: "Gómez, Ana",
      cantidad: 3,
      href: "/cursos/curso-1/calificaciones",
    });
  });

  it("respeta umbrales personalizados y desactivación individual de alertas", () => {
    const cursos = [
      {
        id: "c1",
        etiquetaCurso: "1° B — Historia",
        institucionNombre: "Escuela 2",
        fechasCursadaIso: ["2026-04-10", "2026-04-17"],
        diasSinClaseIso: [],
        contenidos: [
          { id: "k1", fechaIso: "2026-04-10" },
          { id: "k2", fechaIso: "2026-04-17" },
        ],
        alumnos: [
          {
            id: "a1",
            apellido: "Sosa",
            nombre: "Mora",
            archivado: false,
            ausenciasPorFecha: {
              "2026-04-10": "AUSENTE" as const,
              "2026-04-17": "AUSENTE" as const,
            },
            contenidosCalificadosIds: [],
          },
        ],
      },
    ];

    const conUmbral2YSoloAusencias = calcularNotificacionesInicio({
      hoyIso: "2026-04-20",
      cursos,
      preferencias: {
        alertaAusenciasActiva: true,
        alertaAusenciasMinimo: 2,
        alertaCalificacionesActiva: false,
        alertaCalificacionesMinimo: 2,
      },
    });

    expect(conUmbral2YSoloAusencias).toHaveLength(1);
    expect(conUmbral2YSoloAusencias[0].tipo).toBe("AUSENCIAS_CONSECUTIVAS");
    expect(conUmbral2YSoloAusencias[0].cantidad).toBe(2);
  });
});
