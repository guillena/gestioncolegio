import { aNumeroRomano } from "@/lib/domain/romanos";

export type AgrupacionEstructura = "unidad" | "nap" | "tipo";
export type AlcanceEstructura = "todos" | 1 | 2;

export interface ContenidoEstructuraInput {
  id: string;
  nombre: string;
  fechaIso: string;
  cuatrimestre: 1 | 2 | null;
  unidadId: string;
  unidadNumero: number;
  unidadRomano: string;
  tipoActividadId: string;
  tipoActividadNombre: string;
  napId: string;
  napCodigo: string;
  napDescripcion: string;
}

export interface UnidadEstructuraInput {
  id: string;
  numero: number;
}

export interface NapEstructuraInput {
  id: string;
  codigo: string;
  descripcion: string;
}

export interface TipoActividadEstructuraInput {
  id: string;
  nombre: string;
}

export interface HojaContenidoEstructura {
  id: string;
  nombre: string;
  fechaIso: string;
  cuatrimestre: 1 | 2 | null;
  unidadRomano: string;
  napCodigo: string;
  napDescripcion: string;
  tipoActividadNombre: string;
}

export interface NodoSubgrupoEstructura {
  id: string;
  titulo: string;
  subtitulo?: string;
  totalContenidos: number;
  hojas: HojaContenidoEstructura[];
}

export interface NodoGrupoEstructura {
  id: string;
  titulo: string;
  subtitulo?: string;
  totalContenidos: number;
  vacio: boolean;
  subgrupos: NodoSubgrupoEstructura[];
}

export interface ResumenEstructura {
  totalContenidos: number;
  unidadesConContenido: number;
  totalUnidades: number;
  napsConContenido: number;
  totalNaps: number;
  tiposConContenido: number;
  totalTipos: number;
}

export interface EstructuraContenidosResult {
  agrupacion: AgrupacionEstructura;
  alcance: AlcanceEstructura;
  resumen: ResumenEstructura;
  grupos: NodoGrupoEstructura[];
}

function compararNatural(a: string, b: string): number {
  return a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });
}

function ordenarHojas(
  items: ContenidoEstructuraInput[]
): HojaContenidoEstructura[] {
  return [...items]
    .sort((a, b) => {
      const cmpFecha = a.fechaIso.localeCompare(b.fechaIso);
      if (cmpFecha !== 0) return cmpFecha;
      return compararNatural(a.nombre, b.nombre);
    })
    .map((c) => ({
      id: c.id,
      nombre: c.nombre,
      fechaIso: c.fechaIso,
      cuatrimestre: c.cuatrimestre,
      unidadRomano: c.unidadRomano,
      napCodigo: c.napCodigo,
      napDescripcion: c.napDescripcion,
      tipoActividadNombre: c.tipoActividadNombre,
    }));
}

function agruparPorUnidadSubgrupo(
  items: ContenidoEstructuraInput[]
): NodoSubgrupoEstructura[] {
  const porUnidad = new Map<
    string,
    { numero: number; romano: string; items: ContenidoEstructuraInput[] }
  >();
  for (const item of items) {
    const actual = porUnidad.get(item.unidadId);
    if (actual) {
      actual.items.push(item);
    } else {
      porUnidad.set(item.unidadId, {
        numero: item.unidadNumero,
        romano: item.unidadRomano || aNumeroRomano(item.unidadNumero),
        items: [item],
      });
    }
  }

  return [...porUnidad.entries()]
    .sort(([, a], [, b]) => a.numero - b.numero)
    .map(([unidadId, data]) => ({
      id: `u:${unidadId}`,
      titulo: `Unidad ${data.romano}`,
      totalContenidos: data.items.length,
      hojas: ordenarHojas(data.items),
    }));
}

function agruparPorNapSubgrupo(
  items: ContenidoEstructuraInput[]
): NodoSubgrupoEstructura[] {
  const porNap = new Map<
    string,
    { codigo: string; descripcion: string; items: ContenidoEstructuraInput[] }
  >();
  for (const item of items) {
    const actual = porNap.get(item.napId);
    if (actual) {
      actual.items.push(item);
    } else {
      porNap.set(item.napId, {
        codigo: item.napCodigo,
        descripcion: item.napDescripcion,
        items: [item],
      });
    }
  }

  return [...porNap.entries()]
    .sort(([, a], [, b]) => compararNatural(a.codigo, b.codigo))
    .map(([napId, data]) => ({
      id: `n:${napId}`,
      titulo: data.codigo,
      subtitulo: data.descripcion || undefined,
      totalContenidos: data.items.length,
      hojas: ordenarHojas(data.items),
    }));
}

export function construirEstructuraContenidos(params: {
  contenidosC1: ContenidoEstructuraInput[];
  contenidosC2: ContenidoEstructuraInput[];
  unidades: UnidadEstructuraInput[];
  naps: NapEstructuraInput[];
  tipos: TipoActividadEstructuraInput[];
  agrupacion: AgrupacionEstructura;
  alcance: AlcanceEstructura;
}): EstructuraContenidosResult {
  const {
    contenidosC1,
    contenidosC2,
    unidades,
    naps,
    tipos,
    agrupacion,
    alcance,
  } = params;

  const contenidos =
    alcance === 1
      ? contenidosC1
      : alcance === 2
        ? contenidosC2
        : [...contenidosC1, ...contenidosC2];

  const unidadIdsConContenido = new Set(contenidos.map((c) => c.unidadId));
  const napIdsConContenido = new Set(contenidos.map((c) => c.napId));
  const tipoIdsConContenido = new Set(contenidos.map((c) => c.tipoActividadId));

  const resumen: ResumenEstructura = {
    totalContenidos: contenidos.length,
    unidadesConContenido: unidades.filter((u) => unidadIdsConContenido.has(u.id))
      .length,
    totalUnidades: unidades.length,
    napsConContenido: naps.filter((n) => napIdsConContenido.has(n.id)).length,
    totalNaps: naps.length,
    tiposConContenido: tipos.filter((t) => tipoIdsConContenido.has(t.id)).length,
    totalTipos: tipos.length,
  };

  let grupos: NodoGrupoEstructura[] = [];

  if (agrupacion === "unidad") {
    const unidadesOrdenadas = [...unidades].sort((a, b) => a.numero - b.numero);
    grupos = unidadesOrdenadas.map((u) => {
      const items = contenidos.filter((c) => c.unidadId === u.id);
      return {
        id: `grupo-unidad-${u.id}`,
        titulo: `Unidad ${aNumeroRomano(u.numero)}`,
        totalContenidos: items.length,
        vacio: items.length === 0,
        subgrupos: items.length > 0 ? agruparPorNapSubgrupo(items) : [],
      };
    });
  } else if (agrupacion === "nap") {
    const napsOrdenados = [...naps].sort((a, b) =>
      compararNatural(a.codigo, b.codigo)
    );
    grupos = napsOrdenados.map((n) => {
      const items = contenidos.filter((c) => c.napId === n.id);
      return {
        id: `grupo-nap-${n.id}`,
        titulo: n.codigo,
        subtitulo: n.descripcion || undefined,
        totalContenidos: items.length,
        vacio: items.length === 0,
        subgrupos: items.length > 0 ? agruparPorUnidadSubgrupo(items) : [],
      };
    });
  } else {
    grupos = tipos.map((t) => {
      const items = contenidos.filter((c) => c.tipoActividadId === t.id);
      return {
        id: `grupo-tipo-${t.id}`,
        titulo: t.nombre,
        totalContenidos: items.length,
        vacio: items.length === 0,
        subgrupos: items.length > 0 ? agruparPorUnidadSubgrupo(items) : [],
      };
    });
  }

  return {
    agrupacion,
    alcance,
    resumen,
    grupos,
  };
}
