import { describe, expect, it } from "vitest";
import {
  MATERIAS_SECUNDARIA_ARGENTINA,
  filtrarMateriasSecundaria,
} from "../materias-secundaria";

describe("materias-secundaria (catálogo argentino y filtrado sin tildes)", () => {
  it("incluye las materias troncales y orientadas comunes y devuelve todas con query vacía", () => {
    const todas = filtrarMateriasSecundaria("");
    expect(todas.length).toBe(MATERIAS_SECUNDARIA_ARGENTINA.length);
    expect(todas).toContain("Matemática");
    expect(todas).toContain("Prácticas del Lenguaje");
    expect(todas).toContain("Lengua y Literatura");
    expect(todas).toContain("Construcción de la Ciudadanía");
    expect(todas).toContain("Fisicoquímica");
    expect(todas).toContain("Salud y Adolescencia");
  });

  it("filtra ignorando mayúsculas, espacios extremos y tildes", () => {
    expect(filtrarMateriasSecundaria("  matematica ")).toEqual(["Matemática"]);
    expect(filtrarMateriasSecundaria("FISICOQUIMICA")).toEqual(["Fisicoquímica"]);
    expect(filtrarMateriasSecundaria("ciudadania")).toEqual([
      "Construcción de la Ciudadanía",
      "Política y Ciudadanía",
      "Trabajo y Ciudadanía",
    ]);
  });

  it("devuelve arreglo vacío cuando se escribe una materia personalizada fuera del catálogo", () => {
    expect(filtrarMateriasSecundaria("Sistemas Tecnológicos III")).toEqual([]);
  });
});
