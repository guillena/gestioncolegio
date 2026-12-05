import { describe, expect, it } from "vitest";
import { aNumeroRomano } from "@/lib/domain/romanos";
import { deducirCuatrimestre, generarFechasCursada } from "@/lib/domain/ciclo-lectivo";
import {
  calcularPromedioCuatrimestre,
  esNotaCuartoValida,
  obtenerRangoColorCalificacion,
  redondearPromedioEscolar,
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

describe("Calificaciones (.00/.25/.50/.75) y regla exacta de redondeo", () => {
  it("valida únicamente notas entre 1 y 10 en múltiplos de 0.25", () => {
    expect(esNotaCuartoValida(1)).toBe(true);
    expect(esNotaCuartoValida(6.25)).toBe(true);
    expect(esNotaCuartoValida(7.5)).toBe(true);
    expect(esNotaCuartoValida(8.75)).toBe(true);
    expect(esNotaCuartoValida(10)).toBe(true);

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

  it("aplica la regla exacta de redondeo: <=.49 abajo, >=.51 arriba, =.50 según completitud", () => {
    expect(redondearPromedioEscolar(6.49, true)).toBe(6);
    expect(redondearPromedioEscolar(6.49, false)).toBe(6);
    expect(redondearPromedioEscolar(6.51, true)).toBe(7);
    expect(redondearPromedioEscolar(6.51, false)).toBe(7);
    expect(redondearPromedioEscolar(6.5, true)).toBe(7);
    expect(redondearPromedioEscolar(6.5, false)).toBe(6);
  });

  it("calcula promedio y aprobación por cuatrimestre (completo vs incompleto)", () => {
    // 6.50 completo -> 7 APROBADO
    const completo = calcularPromedioCuatrimestre(2, [6.0, 7.0]);
    expect(completo).toEqual({
      totalContenidos: 2,
      contenidosEvaluados: 2,
      promedioExacto: 6.5,
      notaFinal: 7,
      estado: "APROBADO",
    });

    // 6.50 incompleto -> 6 NO_APROBADO
    const incompleto = calcularPromedioCuatrimestre(3, [6.0, 7.0]);
    expect(incompleto).toEqual({
      totalContenidos: 3,
      contenidosEvaluados: 2,
      promedioExacto: 6.5,
      notaFinal: 6,
      estado: "NO_APROBADO",
    });

    // Sin notas -> SIN_EVALUAR
    expect(calcularPromedioCuatrimestre(2, []).estado).toBe("SIN_EVALUAR");
  });

  it("clasifica cromáticamente los rangos (0, 4) rojo, [4, 7) verde, [7, 10] azul y resto neutro", () => {
    // Neutro en nulos, indefinidos, NaN y fuera de (0, 10]
    expect(obtenerRangoColorCalificacion(null)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(undefined)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(Number.NaN)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(-1)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(0)).toBe("NEUTRO");
    expect(obtenerRangoColorCalificacion(10.25)).toBe("NEUTRO");

    // Rojo: entre 0 y 4 no inclusive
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
