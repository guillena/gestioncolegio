import { describe, expect, it } from "vitest";
import {
  calcularFilaInformeFinal,
  formatearCalifFinalInforme,
  formatearIntenC1Informe,
  obtenerRangoColorIntenC1Input,
  valoracionIntermedia,
} from "@/lib/domain/informe-final";
import { informeFinalAlumnoSchema } from "@/lib/validations/schemas";

describe("Reglas de dominio del Informe Final", () => {
  it("calcula TED si 0 <= nota < 4, TEP si 4 <= nota < 7, TEA si >= 7 y vacío si sin nota", () => {
    expect(valoracionIntermedia(0)).toBe("TED");
    expect(valoracionIntermedia(3.75)).toBe("TED");
    expect(valoracionIntermedia(4)).toBe("TEP");
    expect(valoracionIntermedia(6)).toBe("TEP");
    expect(valoracionIntermedia(7)).toBe("TEA");
    expect(valoracionIntermedia(9)).toBe("TEA");
    expect(valoracionIntermedia(null)).toBe("");
  });

  it("calcula CALIF. FINAL como promedio exacto en 2 decimales cuando aprueba C1 en intensificación y C2 directo", () => {
    const fila = calcularFilaInformeFinal({
      alumnoId: "a1",
      documento: "52194420",
      apellido: "ABREGO",
      nombre: "Nahiara",
      cuatrim1: 6,
      cuatrim2: 9,
      inasC1: 2,
      inasC2: 1,
      clasesEfectivas: 30,
      cierre: { intenC1: 7 },
    });

    expect(fila.infInterm1).toBe("TEP");
    expect(fila.infInterm2).toBe("TEA");
    expect(fila.califFinal).toBe(8);
    expect(formatearCalifFinalInforme(fila.califFinal)).toBe("8,00");
    expect(fila.califDef).toBe(8);
    expect(fila.aprobadoEnCursada).toBe(true);
    expect(fila.porcentajeAsistencia).toBe(90);
  });

  it("muestra siempre 2 decimales exactos en CALIF. FINAL (ej. 7 y 8 -> 7,50; 7,25 y 8 -> 7,63)", () => {
    const fila = calcularFilaInformeFinal({
      alumnoId: "a2",
      documento: "52417113",
      apellido: "ECHANIZ",
      nombre: "Alma",
      cuatrim1: 7.25,
      cuatrim2: 8,
      inasC1: 0,
      inasC2: 0,
      clasesEfectivas: 36,
    });

    expect(fila.califFinal).toBe(7.63);
    expect(formatearCalifFinalInforme(fila.califFinal)).toBe("7,63");
    expect(fila.califDef).toBe(7.63);
    expect(fila.aprobadoEnCursada).toBe(true);
  });

  it("pone CI en CALIF. FINAL cuando INTEN 1° CUATRIM es CI y habilita Diciembre/Febrero", () => {
    const filaCi = calcularFilaInformeFinal({
      alumnoId: "a-ci",
      documento: null,
      apellido: "LOPEZ",
      nombre: "Mora",
      cuatrim1: 5,
      cuatrim2: 8.5,
      inasC1: 0,
      inasC2: 0,
      clasesEfectivas: 32,
      cierre: { intenC1: "CI" },
    });

    expect(filaCi.intenC1).toBe("CI");
    expect(formatearIntenC1Informe(filaCi.intenC1)).toBe("CI");
    expect(filaCi.califFinal).toBe("CI");
    expect(formatearCalifFinalInforme(filaCi.califFinal)).toBe("CI");
    expect(filaCi.aprobadoEnCursada).toBe(false);
    expect(filaCi.califDef).toBeNull();
  });

  it("promedia en dos decimales aunque sea < 7 sin dar por aprobado en cursada, tomando Diciembre en CALIF. DEF.", () => {
    const filaDic = calcularFilaInformeFinal({
      alumnoId: "a3",
      documento: null,
      apellido: "PEREZ",
      nombre: "Juan",
      cuatrim1: 5,
      cuatrim2: 6,
      inasC1: 1,
      inasC2: 2,
      clasesEfectivas: 30,
      cierre: { diciembre: 7 },
    });
    expect(filaDic.califFinal).toBe(5.5);
    expect(formatearCalifFinalInforme(filaDic.califFinal)).toBe("5,50");
    expect(filaDic.aprobadoEnCursada).toBe(false);
    expect(filaDic.califDef).toBe(7);

    const filaManual = calcularFilaInformeFinal({
      alumnoId: "a4",
      documento: null,
      apellido: "BATTAGLIA",
      nombre: "Lorenzo",
      cuatrim1: 4,
      cuatrim2: 9,
      inasC1: 0,
      inasC2: 0,
      clasesEfectivas: 30,
      cierre: { califFinalManual: 9 },
    });
    expect(filaManual.califFinal).toBe(9);
    expect(formatearCalifFinalInforme(filaManual.califFinal)).toBe("9,00");
    expect(filaManual.califDef).toBe(9);
    expect(filaManual.aprobadoEnCursada).toBe(true);
  });

  it("valida CI, notas en múltiplos de 0.25 y clasificación cromática en INTEN 1° CUATRIM", () => {
    expect(
      informeFinalAlumnoSchema.safeParse({ alumnoId: "a1", intenC1: "ci" })
    ).toMatchObject({ success: true, data: { intenC1: "CI" } });
    expect(
      informeFinalAlumnoSchema.safeParse({ alumnoId: "a1", intenC1: "CI" })
    ).toMatchObject({ success: true, data: { intenC1: "CI" } });
    expect(
      informeFinalAlumnoSchema.safeParse({ alumnoId: "a1", intenC1: "APROB" })
        .success
    ).toBe(false);
    expect(
      informeFinalAlumnoSchema.safeParse({ alumnoId: "a1", intenC1: 7.3 })
        .success
    ).toBe(false);
    expect(
      informeFinalAlumnoSchema.safeParse({
        alumnoId: "a1",
        intenC1: "7,25",
        diciembre: 8.25,
      }).success
    ).toBe(true);

    expect(obtenerRangoColorIntenC1Input("ci")).toBe("CI");
    expect(obtenerRangoColorIntenC1Input("3.5")).toBe("ROJO");
    expect(obtenerRangoColorIntenC1Input("5,25")).toBe("VERDE");
    expect(obtenerRangoColorIntenC1Input("8.75")).toBe("AZUL");
    expect(obtenerRangoColorIntenC1Input("")).toBe("NEUTRO");
  });
});
