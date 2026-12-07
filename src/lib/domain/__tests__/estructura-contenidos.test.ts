import { describe, expect, it } from "vitest";
import {
  construirEstructuraContenidos,
  type ContenidoEstructuraInput,
} from "@/lib/domain/estructura-contenidos";

const unidades = [
  { id: "u2", numero: 2 },
  { id: "u1", numero: 1 },
  { id: "u3", numero: 3 },
];

const naps = [
  { id: "n2", codigo: "NAP 2", descripcion: "Geometría y medida" },
  { id: "n1", codigo: "NAP 1", descripcion: "Números y operaciones" },
  { id: "n3", codigo: "NAP 3", descripcion: "Probabilidad y estadística" },
];

const tipos = [
  { id: "t1", nombre: "TP individual" },
  { id: "t2", nombre: "Evaluación" },
  { id: "t3", nombre: "Lección" },
];

const contenidosC1: ContenidoEstructuraInput[] = [
  {
    id: "c2",
    nombre: "Evaluación Unidad I",
    fechaIso: "2026-05-10",
    cuatrimestre: 1,
    unidadId: "u1",
    unidadNumero: 1,
    unidadRomano: "I",
    tipoActividadId: "t2",
    tipoActividadNombre: "Evaluación",
    napId: "n1",
    napCodigo: "NAP 1",
    napDescripcion: "Números y operaciones",
  },
  {
    id: "c1",
    nombre: "TP Fracciones",
    fechaIso: "2026-04-12",
    cuatrimestre: 1,
    unidadId: "u1",
    unidadNumero: 1,
    unidadRomano: "I",
    tipoActividadId: "t1",
    tipoActividadNombre: "TP individual",
    napId: "n1",
    napCodigo: "NAP 1",
    napDescripcion: "Números y operaciones",
  },
  {
    id: "c3",
    nombre: "Triángulos",
    fechaIso: "2026-06-01",
    cuatrimestre: 1,
    unidadId: "u2",
    unidadNumero: 2,
    unidadRomano: "II",
    tipoActividadId: "t1",
    tipoActividadNombre: "TP individual",
    napId: "n2",
    napCodigo: "NAP 2",
    napDescripcion: "Geometría y medida",
  },
];

const contenidosC2: ContenidoEstructuraInput[] = [
  {
    id: "c4",
    nombre: "Ángulos y polígonos",
    fechaIso: "2026-09-05",
    cuatrimestre: 2,
    unidadId: "u2",
    unidadNumero: 2,
    unidadRomano: "II",
    tipoActividadId: "t2",
    tipoActividadNombre: "Evaluación",
    napId: "n2",
    napCodigo: "NAP 2",
    napDescripcion: "Geometría y medida",
  },
];

describe("construirEstructuraContenidos", () => {
  it("agrupa por Unidad -> NAP -> Contenidos ordenados por número y fecha, incluyendo unidades con 0 contenidos", () => {
    const res = construirEstructuraContenidos({
      contenidosC1,
      contenidosC2,
      unidades,
      naps,
      tipos,
      agrupacion: "unidad",
      alcance: "todos",
    });

    expect(res.resumen).toEqual({
      totalContenidos: 4,
      unidadesConContenido: 2,
      totalUnidades: 3,
      napsConContenido: 2,
      totalNaps: 3,
      tiposConContenido: 2,
      totalTipos: 3,
    });

    expect(res.grupos.map((g) => g.titulo)).toEqual([
      "Unidad I",
      "Unidad II",
      "Unidad III",
    ]);

    // Unidad I: 2 contenidos ordenados por fecha ascendente bajo NAP 1
    expect(res.grupos[0].totalContenidos).toBe(2);
    expect(res.grupos[0].vacio).toBe(false);
    expect(res.grupos[0].subgrupos).toHaveLength(1);
    expect(res.grupos[0].subgrupos[0].titulo).toBe("NAP 1");
    expect(res.grupos[0].subgrupos[0].hojas.map((h) => h.nombre)).toEqual([
      "TP Fracciones",
      "Evaluación Unidad I",
    ]);

    // Unidad III: vacía con 0 contenidos
    expect(res.grupos[2].totalContenidos).toBe(0);
    expect(res.grupos[2].vacio).toBe(true);
    expect(res.grupos[2].subgrupos).toEqual([]);
  });

  it("agrupa por NAP -> Unidad -> Contenidos mostrando NAP con 0 contenidos", () => {
    const res = construirEstructuraContenidos({
      contenidosC1,
      contenidosC2,
      unidades,
      naps,
      tipos,
      agrupacion: "nap",
      alcance: "todos",
    });

    expect(res.grupos.map((g) => g.titulo)).toEqual(["NAP 1", "NAP 2", "NAP 3"]);
    expect(res.grupos[0].subtitulo).toBe("Números y operaciones");
    expect(res.grupos[1].subgrupos.map((s) => s.titulo)).toEqual(["Unidad II"]);
    expect(res.grupos[1].subgrupos[0].hojas).toHaveLength(2);
    expect(res.grupos[2].vacio).toBe(true);
    expect(res.grupos[2].totalContenidos).toBe(0);
  });

  it("agrupa por Tipo de actividad -> Unidad -> Contenidos manteniendo tipos con 0 contenidos", () => {
    const res = construirEstructuraContenidos({
      contenidosC1,
      contenidosC2,
      unidades,
      naps,
      tipos,
      agrupacion: "tipo",
      alcance: "todos",
    });

    expect(res.grupos.map((g) => g.titulo)).toEqual([
      "TP individual",
      "Evaluación",
      "Lección",
    ]);
    expect(res.grupos[0].subgrupos.map((s) => s.titulo)).toEqual([
      "Unidad I",
      "Unidad II",
    ]);
    expect(res.grupos[2].vacio).toBe(true);
    expect(res.grupos[2].totalContenidos).toBe(0);
  });

  it("filtra correctamente por 1.º y 2.º cuatrimestre", () => {
    const soloC1 = construirEstructuraContenidos({
      contenidosC1,
      contenidosC2,
      unidades,
      naps,
      tipos,
      agrupacion: "unidad",
      alcance: 1,
    });
    expect(soloC1.resumen.totalContenidos).toBe(3);
    expect(soloC1.grupos[1].totalContenidos).toBe(1);

    const soloC2 = construirEstructuraContenidos({
      contenidosC1,
      contenidosC2,
      unidades,
      naps,
      tipos,
      agrupacion: "unidad",
      alcance: 2,
    });
    expect(soloC2.resumen.totalContenidos).toBe(1);
    expect(soloC2.resumen.unidadesConContenido).toBe(1);
    expect(soloC2.grupos[0].vacio).toBe(true);
    expect(soloC2.grupos[1].totalContenidos).toBe(1);
  });
});
