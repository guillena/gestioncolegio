import { describe, expect, it } from "vitest";
import {
  calcularFilaInformeFinal,
  formatearNotaInforme,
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

  it("calcula CALIF. FINAL como promedio cuando aprueba C1 en intensificación y C2 directo", () => {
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
    expect(fila.califDef).toBe(8);
    expect(fila.aprobadoEnCursada).toBe(true);
    expect(fila.porcentajeAsistencia).toBe(90);
  });

  it("conserva decimales en CALIF. FINAL (ej. 7 y 8 -> 7.50)", () => {
    const fila = calcularFilaInformeFinal({
      alumnoId: "a2",
      documento: "52417113",
      apellido: "ECHANIZ",
      nombre: "Alma",
      cuatrim1: 7,
      cuatrim2: 8,
      inasC1: 0,
      inasC2: 0,
      clasesEfectivas: 36,
    });

    expect(fila.califFinal).toBe(7.5);
    expect(formatearNotaInforme(fila.califFinal)).toBe("7,50");
    expect(fila.califDef).toBe(7.5);
    expect(fila.aprobadoEnCursada).toBe(true);
  });

  it("toma Diciembre o Febrero en CALIF. DEF. cuando no aprobó en cursada y respeta override manual", () => {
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
    expect(filaDic.aprobadoEnCursada).toBe(false);
    expect(filaDic.califFinal).toBeNull();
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
    expect(filaManual.califDef).toBe(9);
    expect(filaManual.aprobadoEnCursada).toBe(true);
  });

  it("valida múltiplos de 0.25 en notas de intensificación", () => {
    expect(
      informeFinalAlumnoSchema.safeParse({ alumnoId: "a1", intenC1: 7.3 }).success
    ).toBe(false);
    expect(
      informeFinalAlumnoSchema.safeParse({ alumnoId: "a1", intenC1: 7.5, diciembre: 8.25 })
        .success
    ).toBe(true);
  });
});
