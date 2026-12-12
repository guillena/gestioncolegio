import {
  NOTA_APROBACION,
  calcularPromedioCuatrimestre,
  obtenerRangoColorCalificacion,
  type RangoColorCalificacion,
  type ResumenCuatrimestreAlumno,
} from "@/lib/domain/calificaciones";

export interface ContenidoTrayectoriaInput {
  id: string;
  nombre: string;
  fechaIso: string;
  unidadRomano: string;
  tipoActividadNombre: string;
  napCodigo?: string;
}

export type EstadoItemTrayectoria = "ADEUDA" | "DESAPROBO" | "APROBADO";

export interface ItemTrayectoriaContenido {
  id: string;
  nombre: string;
  fechaIso: string;
  unidadRomano: string;
  tipoActividadNombre: string;
  napCodigo?: string;
  estado: EstadoItemTrayectoria;
  nota: number | null;
  rangoColor: RangoColorCalificacion;
}

export interface TrayectoriaCuatrimestre {
  totalContenidos: number;
  adeuda: ItemTrayectoriaContenido[];
  desaprobo: ItemTrayectoriaContenido[];
  aprobado: ItemTrayectoriaContenido[];
  resumen: ResumenCuatrimestreAlumno;
}

export function construirTrayectoriaCuatrimestre(params: {
  contenidos: ContenidoTrayectoriaInput[];
  notasPorContenido: Record<string, number | undefined>;
  calificacionManual?: number | null;
}): TrayectoriaCuatrimestre {
  const { contenidos, notasPorContenido, calificacionManual = null } = params;

  const ordenados = [...contenidos].sort((a, b) => {
    const cmpFecha = a.fechaIso.localeCompare(b.fechaIso);
    if (cmpFecha !== 0) return cmpFecha;
    return a.nombre.localeCompare(b.nombre, "es", {
      numeric: true,
      sensitivity: "base",
    });
  });

  const adeuda: ItemTrayectoriaContenido[] = [];
  const desaprobo: ItemTrayectoriaContenido[] = [];
  const aprobado: ItemTrayectoriaContenido[] = [];
  const notasRegistradas: number[] = [];

  for (const c of ordenados) {
    const notaRaw = notasPorContenido[c.id];
    const tieneNota =
      notaRaw !== undefined && notaRaw !== null && Number.isFinite(notaRaw);

    if (!tieneNota) {
      adeuda.push({
        id: c.id,
        nombre: c.nombre,
        fechaIso: c.fechaIso,
        unidadRomano: c.unidadRomano,
        tipoActividadNombre: c.tipoActividadNombre,
        napCodigo: c.napCodigo,
        estado: "ADEUDA",
        nota: null,
        rangoColor: "NEUTRO",
      });
      continue;
    }

    notasRegistradas.push(notaRaw);
    const rangoColor = obtenerRangoColorCalificacion(notaRaw);

    if (notaRaw < NOTA_APROBACION) {
      desaprobo.push({
        id: c.id,
        nombre: c.nombre,
        fechaIso: c.fechaIso,
        unidadRomano: c.unidadRomano,
        tipoActividadNombre: c.tipoActividadNombre,
        napCodigo: c.napCodigo,
        estado: "DESAPROBO",
        nota: notaRaw,
        rangoColor,
      });
    } else {
      aprobado.push({
        id: c.id,
        nombre: c.nombre,
        fechaIso: c.fechaIso,
        unidadRomano: c.unidadRomano,
        tipoActividadNombre: c.tipoActividadNombre,
        napCodigo: c.napCodigo,
        estado: "APROBADO",
        nota: notaRaw,
        rangoColor,
      });
    }
  }

  const resumen = calcularPromedioCuatrimestre(
    ordenados.length,
    notasRegistradas,
    calificacionManual
  );

  return {
    totalContenidos: ordenados.length,
    adeuda,
    desaprobo,
    aprobado,
    resumen,
  };
}

export interface AlumnoBuscadorTrayectoria {
  alumnoId: string;
  apellido: string;
  nombre: string;
  documento: string | null;
  cursoId: string;
  cursoEtiqueta: string; // ej. "2° A — Geografía"
  cicloLectivoId: string;
  cicloAnio: number;
  institucionId: string;
  institucionNombre: string;
}

function normalizarBusqueda(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filtrarAlumnosTrayectoria(params: {
  alumnos: AlumnoBuscadorTrayectoria[];
  query: string;
  cicloLectivoId?: string;
  institucionId?: string;
}): AlumnoBuscadorTrayectoria[] {
  const { alumnos, query, cicloLectivoId = "", institucionId = "" } = params;
  const q = normalizarBusqueda(query);

  return alumnos.filter((al) => {
    if (cicloLectivoId && al.cicloLectivoId !== cicloLectivoId) return false;
    if (institucionId && al.institucionId !== institucionId) return false;
    if (!q) return true;

    const apellidoNombre = normalizarBusqueda(`${al.apellido}, ${al.nombre}`);
    const apellidoNombreSinComa = normalizarBusqueda(
      `${al.apellido} ${al.nombre}`
    );
    const nombreApellido = normalizarBusqueda(`${al.nombre} ${al.apellido}`);
    const dni = normalizarBusqueda(al.documento ?? "");

    return (
      apellidoNombre.includes(q) ||
      apellidoNombreSinComa.includes(q) ||
      nombreApellido.includes(q) ||
      dni.includes(q)
    );
  });
}
