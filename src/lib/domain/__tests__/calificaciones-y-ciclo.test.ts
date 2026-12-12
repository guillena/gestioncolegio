import { describe, expect, it } from "vitest";
import { aNumeroRomano } from "@/lib/domain/romanos";
import {
  calcularVentanaFechasAsistencia,
  deducirCuatrimestre,
  desplazarIndiceVentanaAsistencia,
  generarFechasCursada,
  seleccionarFechasResumidasAsistencia,
} from "@/lib/domain/ciclo-lectivo";
import {
  calcularPromedioCuatrimestre,
  esNotaCuartoValida,
  obtenerRangoColorCalificacion,
  obtenerRangoColorIntermedio,
  obtenerValoracionIntermedia,
} from "@/lib/domain/calificaciones";
import {
  ausenciaSchema,
  calificacionSchema,
  cicloLectivoSchema,
} from "@/lib/validations/schemas";

describe("Números romanos para Unidades", () => {
  it("convierte correctamente enteros a romanos", () => {
    expect(aNumeroRomano(1)).toBe("I");
    expect(aNumeroRomano(2)).toBe("II");
    expect(aNumeroRomano(3)).toBe("III");
    expect(aNumeroRomano(4)).toBe("IV");
    expect(aNumeroRomano(5)).toBe("V");
    expect(aNumeroRomano(9)).toBe("IX");
    expect(aNumeroRomano(10)).toBe("X");
  });
});

describe("Ciclo Lectivo: deducción de cuatrimestre y fechas de cursada", () => {
  const ciclo2026 = {
    c1Inicio: "2026-03-01",
    c1Fin: "2026-07-01",
    c2Inicio: "2026-08-01",
    c2Fin: "2026-12-01",
  };

  it("deduce automáticamente C1, C2 o null según fecha", () => {
    expect(deducirCuatrimestre("2026-03-01", ciclo2026)).toBe(1);
    expect(deducirCuatrimestre("2026-05-15", ciclo2026)).toBe(1);
    expect(deducirCuatrimestre("2026-07-01", ciclo2026)).toBe(1);
    expect(deducirCuatrimestre("2026-07-15", ciclo2026)).toBeNull();
    expect(deducirCuatrimestre("2026-08-01", ciclo2026)).toBe(2);
    expect(deducirCuatrimestre("2026-11-20", ciclo2026)).toBe(2);
    expect(deducirCuatrimestre("2026-12-15", ciclo2026)).toBeNull();
  });

  it("genera únicamente los días de cursada (ej. Martes) dentro del cuatrimestre", () => {
    const martesC1 = generarFechasCursada(ciclo2026, 1, [2]); // 2 = Martes
    expect(martesC1[0]).toBe("2026-03-03");
    expect(martesC1[1]).toBe("2026-03-10");
    expect(martesC1[martesC1.length - 1]).toBe("2026-06-30");
    expect(martesC1.length).toBe(18);
  });

  it("selecciona en vista resumida las últimas 4 fechas <= hoy o las primeras 4 si el cuatrimestre aún no inició", () => {
    const martesC1 = generarFechasCursada(ciclo2026, 1, [2]);
    const martesC2 = generarFechasCursada(ciclo2026, 2, [2]);

    // Mitad de cuatrimestre (2026-05-20): últimas 4 fechas calendario <= hoy
    expect(seleccionarFechasResumidasAsistencia(martesC1, "2026-05-20")).toEqual([
      "2026-04-28",
      "2026-05-05",
      "2026-05-12",
      "2026-05-19",
    ]);

    // Día exacto de clase (2026-05-19): incluye hoy como 4.ª fecha
    expect(seleccionarFechasResumidasAsistencia(martesC1, "2026-05-19")).toEqual([
      "2026-04-28",
      "2026-05-05",
      "2026-05-12",
      "2026-05-19",
    ]);

    // Inicio de cuatrimestre con menos de 4 fechas <= hoy (2026-03-11 -> solo 2 martes transcurridos)
    expect(seleccionarFechasResumidasAsistencia(martesC1, "2026-03-11")).toEqual([
      "2026-03-03",
      "2026-03-10",
    ]);

    // Cuatrimestre aún no iniciado (0 fechas <= hoy): muestra las primeras 4 del cuatrimestre
    expect(seleccionarFechasResumidasAsistencia(martesC2, "2026-05-20")).toEqual([
      "2026-08-04",
      "2026-08-11",
      "2026-08-18",
      "2026-08-25",
    ]);

    // Cuatrimestre ya finalizado (2026-12-10 sobre C1): muestra las últimas 4 de C1
    expect(seleccionarFechasResumidasAsistencia(martesC1, "2026-12-10")).toEqual([
      "2026-06-09",
      "2026-06-16",
      "2026-06-23",
      "2026-06-30",
    ]);
  });

  it("calcula ventana deslizante de 4 fechas y permite desplazarse de a 2 hacia anteriores y siguientes con clamp en bordes", () => {
    const martesC1 = generarFechasCursada(ciclo2026, 1, [2]); // 18 fechas (índices 0..17)

    // Posición inicial en 2026-05-20 -> índices 8..11 (28/04, 05/05, 12/05, 19/05)
    const inicial = calcularVentanaFechasAsistencia({
      fechas: martesC1,
      hoyIso: "2026-05-20",
    });
    expect(inicial.inicio).toBe(8);
    expect(inicial.fechasVisibles).toEqual([
      "2026-04-28",
      "2026-05-05",
      "2026-05-12",
      "2026-05-19",
    ]);
    expect(inicial.anterioresOcultas).toBe(8);
    expect(inicial.siguientesOcultas).toBe(6);
    expect(inicial.esVentanaInicial).toBe(true);

    // Retroceder 1 clic (de a 2 fechas) -> índice 6..9
    const idxAnt = desplazarIndiceVentanaAsistencia({
      totalFechas: martesC1.length,
      inicioActual: inicial.inicio,
      direccion: "anterior",
    });
    expect(idxAnt).toBe(6);
    const trasRetroceder = calcularVentanaFechasAsistencia({
      fechas: martesC1,
      hoyIso: "2026-05-20",
      inicioOverride: idxAnt,
    });
    expect(trasRetroceder.fechasVisibles).toEqual([
      "2026-04-14",
      "2026-04-21",
      "2026-04-28",
      "2026-05-05",
    ]);
    expect(trasRetroceder.anterioresOcultas).toBe(6);
    expect(trasRetroceder.siguientesOcultas).toBe(8);
    expect(trasRetroceder.esVentanaInicial).toBe(false);

    // Avanzar 1 clic (de a 2 fechas) desde 6 -> vuelve a 8 (ventana inicial)
    const idxSig = desplazarIndiceVentanaAsistencia({
      totalFechas: martesC1.length,
      inicioActual: trasRetroceder.inicio,
      direccion: "siguiente",
    });
    expect(idxSig).toBe(8);
    const vueltaInicial = calcularVentanaFechasAsistencia({
      fechas: martesC1,
      hoyIso: "2026-05-20",
      inicioOverride: idxSig,
    });
    expect(vueltaInicial.esVentanaInicial).toBe(true);

    // Clamp en borde izquierdo (desde índice 1 retroceder 2 -> 0) y derecho (desde 13 avanzar 2 -> 14 = 18 - 4)
    expect(
      desplazarIndiceVentanaAsistencia({
        totalFechas: 18,
        inicioActual: 1,
        direccion: "anterior",
      })
    ).toBe(0);
    expect(
      desplazarIndiceVentanaAsistencia({
        totalFechas: 18,
        inicioActual: 13,
        direccion: "siguiente",
      })
    ).toBe(14);
  });

  it("rechaza rangos inválidos o superpuestos de cuatrimestres", () => {
    expect(
      cicloLectivoSchema.safeParse({
        anio: 2026,
        c1Inicio: "2026-07-01",
        c1Fin: "2026-03-01",
        c2Inicio: "2026-08-01",
        c2Fin: "2026-12-01",
      }).success
    ).toBe(false);

    expect(
      cicloLectivoSchema.safeParse({
        anio: 2026,
        c1Inicio: "2026-03-01",
        c1Fin: "2026-08-15",
        c2Inicio: "2026-08-01",
        c2Fin: "2026-12-01",
      }).success
    ).toBe(false);
  });
});

describe("Calificaciones (.00/.25/.50/.75), Calificación C1/C2, Intermedio y Promedio", () => {
  it("valida únicamente notas entre 1 y 10 en múltiplos de 0.25", () => {
    expect(esNotaCuartoValida(1)).toBe(true);
    expect(esNotaCuartoValida(6.25)).toBe(true);
    expect(esNotaCuartoValida(7.5)).toBe(true);
    expect(esNotaCuartoValida(8.75)).toBe(true);
    expect(esNotaCuartoValida(10)).toBe(true);

    expect(esNotaCuartoValida(0)).toBe(false);
    expect(esNotaCuartoValida(0.75)).toBe(false);
    expect(esNotaCuartoValida(10.25)).toBe(false);
    expect(esNotaCuartoValida(7.3)).toBe(false);
    expect(esNotaCuartoValida(6.1)).toBe(false);
    expect(esNotaCuartoValida(8.33)).toBe(false);

    expect(
      calificacionSchema.safeParse({ alumnoId: "a1", contenidoId: "c1", nota: 7.3 }).success
    ).toBe(false);
    expect(
      calificacionSchema.safeParse({ alumnoId: "a1", contenidoId: "c1", nota: 7.75 }).success
    ).toBe(true);
  });

  it("toma la nota máxima cuando todos los contenidos tienen nota >= 7 (TEA)", () => {
    const res = calcularPromedioCuatrimestre(3, [7.0, 9.25, 8.0]);
    expect(res).toEqual({
      totalContenidos: 3,
      contenidosEvaluados: 3,
      promedioExacto: 8.08,
      calificacionAutomatica: 9.25,
      calificacionManual: null,
      calificacion: 9.25,
      esManual: false,
      intermedio: "TEA",
      estado: "APROBADO",
    });
  });

  it("toma la nota más baja cuando todas las notas están cargadas y alguna es < 7", () => {
    const tep = calcularPromedioCuatrimestre(3, [8.0, 5.5, 9.0]);
    expect(tep.calificacion).toBe(5.5);
    expect(tep.intermedio).toBe("TEP");
    expect(tep.promedioExacto).toBe(7.5);
    expect(tep.estado).toBe("NO_APROBADO");

    const ted = calcularPromedioCuatrimestre(3, [8.0, 3.25, 9.0]);
    expect(ted.calificacion).toBe(3.25);
    expect(ted.intermedio).toBe("TED");
    expect(ted.promedioExacto).toBe(6.75);
  });

  it("cuenta contenidos vacíos como 0 cuando hay al menos una nota cargada (Opción B1)", () => {
    // [8, 9, vacío] -> vector [8, 9, 0] -> Calificación = 0 (TED), Promedio = 17/3 = 5.67
    const incompleto = calcularPromedioCuatrimestre(3, [8.0, 9.0]);
    expect(incompleto).toEqual({
      totalContenidos: 3,
      contenidosEvaluados: 2,
      promedioExacto: 5.67,
      calificacionAutomatica: 0,
      calificacionManual: null,
      calificacion: 0,
      esManual: false,
      intermedio: "TED",
      estado: "NO_APROBADO",
    });

    // 4 contenidos con [8, 7] y 2 vacíos -> Promedio = 15/4 = 3.75
    const cuatro = calcularPromedioCuatrimestre(4, [8.0, 7.0]);
    expect(cuatro.promedioExacto).toBe(3.75);
    expect(cuatro.calificacion).toBe(0);
    expect(cuatro.intermedio).toBe("TED");
  });

  it("muestra vacío cuando no hay ninguna nota cargada, salvo que exista calificación manual", () => {
    const vacio = calcularPromedioCuatrimestre(3, []);
    expect(vacio).toEqual({
      totalContenidos: 3,
      contenidosEvaluados: 0,
      promedioExacto: null,
      calificacionAutomatica: null,
      calificacionManual: null,
      calificacion: null,
      esManual: false,
      intermedio: "",
      estado: "SIN_EVALUAR",
    });

    // Con override manual docente
    const manualSinNotas = calcularPromedioCuatrimestre(3, [], 6.5);
    expect(manualSinNotas.promedioExacto).toBeNull();
    expect(manualSinNotas.calificacionAutomatica).toBeNull();
    expect(manualSinNotas.calificacion).toBe(6.5);
    expect(manualSinNotas.esManual).toBe(true);
    expect(manualSinNotas.intermedio).toBe("TEP");

    const manualConNotas = calcularPromedioCuatrimestre(3, [8.0, 9.0], 7.5);
    expect(manualConNotas.calificacionAutomatica).toBe(0);
    expect(manualConNotas.calificacion).toBe(7.5);
    expect(manualConNotas.esManual).toBe(true);
    expect(manualConNotas.intermedio).toBe("TEA");
    expect(manualConNotas.promedioExacto).toBe(5.67);
  });

  it("clasifica cromáticamente [0, 4) rojo (TED), [4, 7) verde (TEP), [7, 10] azul (TEA) y resto neutro", () => {
    expect(obtenerRangoColorCalificacion(null)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(undefined)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(Number.NaN)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(-1)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(10.25)).toBe("NEUTRO");

    // Rojo: entre 0 inclusive y 4 no inclusive
    expect(obtenerRangoColorCalificacion(0)).toBe("ROJO");
    expect(obtenerRangoColorCalificacion(0.25)).toBe("ROJO");
    expect(obtenerRangoColorCalificacion(1)).toBe("ROJO");
    expect(obtenerRangoColorCalificacion(2.5)).toBe("ROJO");
    expect(obtenerRangoColorCalificacion(3.75)).toBe("ROJO");
    expect(obtenerRangoColorCalificacion(3.99)).toBe("ROJO");

    // Verde: entre 4 inclusive y 7 no inclusive
    expect(obtenerRangoColorCalificacion(4)).toBe("VERDE");
    expect(obtenerRangoColorCalificacion(4.25)).toBe("VERDE");
    expect(obtenerRangoColorCalificacion(5.5)).toBe("VERDE");
    expect(obtenerRangoColorCalificacion(6.75)).toBe("VERDE");
    expect(obtenerRangoColorCalificacion(6.99)).toBe("VERDE");

    // Azul: entre 7 inclusive y 10 inclusive
    expect(obtenerRangoColorCalificacion(7)).toBe("AZUL");
    expect(obtenerRangoColorCalificacion(7.25)).toBe("AZUL");
    expect(obtenerRangoColorCalificacion(8.5)).toBe("AZUL");
    expect(obtenerRangoColorCalificacion(10)).toBe("AZUL");

    // Valoraciones intermedias y sus colores
    expect(obtenerValoracionIntermedia(0)).toBe("TED");
    expect(obtenerValoracionIntermedia(3.75)).toBe("TED");
    expect(obtenerValoracionIntermedia(4)).toBe("TEP");
    expect(obtenerValoracionIntermedia(6.75)).toBe("TEP");
    expect(obtenerValoracionIntermedia(7)).toBe("TEA");
    expect(obtenerValoracionIntermedia(10)).toBe("TEA");
    expect(obtenerValoracionIntermedia(null)).toBe("");

    expect(obtenerRangoColorIntermedio("TED")).toBe("ROJO");
    expect(obtenerRangoColorIntermedio("TEP")).toBe("VERDE");
    expect(obtenerRangoColorIntermedio("TEA")).toBe("AZUL");
    expect(obtenerRangoColorIntermedio("")).toBe("NEUTRO");
  });

  it("valida los 3 únicos tipos de ausencia permitidos", () => {
    expect(
      ausenciaSchema.safeParse({
        alumnoId: "a1",
        cursoId: "c1",
        fecha: "2026-03-03",
        tipo: "AUSENTE",
      }).success
    ).toBe(true);
    expect(
      ausenciaSchema.safeParse({
        alumnoId: "a1",
        cursoId: "c1",
        fecha: "2026-03-03",
        tipo: "OTRO",
      }).success
    ).toBe(false);
  });
});
