import { describe, expect, it } from "vitest";
import {
  ANIOS_ESCOLARES,
  MATERIAS_SECUNDARIA_ARGENTINA,
  compararCursosPorAnioYDivision,
  filtrarMateriasSecundaria,
  normalizarAnioEscolar,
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

  it("define los años escolares de 1° a 7° y normaliza formatos equivalentes", () => {
    expect([...ANIOS_ESCOLARES]).toEqual([
      "1°",
      "2°",
      "3°",
      "4°",
      "5°",
      "6°",
      "7°",
    ]);
    expect(normalizarAnioEscolar("")).toBe("1°");
    expect(normalizarAnioEscolar("2do")).toBe("2°");
    expect(normalizarAnioEscolar("3ro")).toBe("3°");
    expect(normalizarAnioEscolar("7mo")).toBe("7°");
    expect(normalizarAnioEscolar("5º")).toBe("5°");
    expect(normalizarAnioEscolar("4°")).toBe("4°");
  });

  it("ordena cursos primero por año escolar y luego por división en orden natural", () => {
    const desordenados = [
      { anioEscolar: "3°", division: "1ra", materia: "Historia", institucion: { nombre: "Escuela A" } },
      { anioEscolar: "1°", division: "10ma", materia: "Matemática", institucion: { nombre: "Escuela A" } },
      { anioEscolar: "2do", division: "2da", materia: "Geografía", institucion: { nombre: "Escuela B" } },
      { anioEscolar: "1°", division: "2da", materia: "Lengua", institucion: { nombre: "Escuela B" } },
      { anioEscolar: "2°", division: "1ra", materia: "Biología", institucion: { nombre: "Escuela A" } },
    ];

    const ordenados = [...desordenados].sort(compararCursosPorAnioYDivision);

    expect(ordenados.map((c) => `${normalizarAnioEscolar(c.anioEscolar)} ${c.division}`)).toEqual([
      "1° 2da",
      "1° 10ma",
      "2° 1ra",
      "2° 2da",
      "3° 1ra",
    ]);
  });
});
