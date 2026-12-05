import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import {
  DomainConflictError,
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
} from "@/lib/services/institutions-and-cycles";
import { crearAlumno } from "@/lib/services/attendance-tracking";
import {
  TIPOS_ACTIVIDAD_POR_DEFECTO,
  actualizarContenido,
  agregarSiguienteUnidadCurso,
  crearContenido,
  crearNapCurso,
  crearTipoActividad,
  listarTiposActividad,
  obtenerGrillaCalificaciones,
  registrarCalificacion,
} from "@/lib/services/contents-and-grading";

const suffix = `cont-${Date.now()}`;
let usuarioId = "";
let tipoId = "";

beforeAll(async () => {
  const u = await prisma.usuario.create({
    data: {
      nombre: "Test Cont",
      login: `test_${suffix}`,
      passwordHash: await hashPassword("TestPass123"),
    },
  });
  usuarioId = u.id;
});

afterAll(async () => {
  if (usuarioId) {
    await prisma.curso.deleteMany({ where: { institucion: { usuarioId } } });
    await prisma.usuario.deleteMany({ where: { id: usuarioId } });
  }
  if (tipoId) await prisma.tipoActividad.deleteMany({ where: { id: tipoId } });
});

describe("Servicio contents-and-grading", () => {
  it("crea unidad V, tipo único, NAP, deduce C1/C2 por fecha y aplica redondeo .50 completo vs incompleto", async () => {
    const inst = await crearInstitucion(usuarioId, { nombre: `Col Cont ${suffix}` });
    const anio = 2092;
    const ciclo = await crearCicloLectivo(usuarioId, {
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-07-01`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-12-01`,
    });

    const curso = await crearCurso(usuarioId, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "2do",
      division: "2da",
      materia: "Geografía",
    });

    const u5 = await agregarSiguienteUnidadCurso(usuarioId, curso.id);
    expect(u5.romano).toBe("V");

    // Verificar los 6 tipos de actividad por defecto al inicio en el orden esperado
    const tiposDefecto = await listarTiposActividad();
    expect(tiposDefecto.slice(0, 6).map((t) => t.nombre)).toEqual([
      ...TIPOS_ACTIVIDAD_POR_DEFECTO,
    ]);
    const tpGrupal = tiposDefecto.find((t) => t.nombre === "TP Grupal")!;
    expect(tpGrupal).toBeDefined();

    const tipo = await crearTipoActividad({ nombre: `Taller ${suffix}` });
    tipoId = tipo.id;
    await expect(
      crearTipoActividad({ nombre: `taller ${suffix}` })
    ).rejects.toThrow(DomainConflictError);

    const nap = await crearNapCurso(usuarioId, {
      cursoId: curso.id,
      codigo: "NAP 1",
      descripcion: "Mapas temáticos",
    });

    const c1 = await crearContenido(usuarioId, {
      cursoId: curso.id,
      nombre: "Tema A",
      fecha: `${anio}-04-10`,
      unidadId: u5.id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });
    const c2 = await crearContenido(usuarioId, {
      cursoId: curso.id,
      nombre: "Tema B",
      fecha: `${anio}-05-10`,
      unidadId: u5.id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });

    const alCompleto = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Álvarez",
      nombre: "Sol",
    });
    const alIncompleto = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Benítez",
      nombre: "Tomás",
    });

    await registrarCalificacion(usuarioId, {
      alumnoId: alCompleto.id,
      contenidoId: c1.id,
      nota: 6.0,
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: alCompleto.id,
      contenidoId: c2.id,
      nota: 7.0,
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: alIncompleto.id,
      contenidoId: c1.id,
      nota: 6.5,
    });

    const grilla = await obtenerGrillaCalificaciones(usuarioId, curso.id);
    expect(grilla!.contenidosC1).toHaveLength(2);
    expect(grilla!.contenidosC2).toHaveLength(0);

    const sol = grilla!.alumnos.find((a) => a.alumnoId === alCompleto.id)!;
    const tomas = grilla!.alumnos.find((a) => a.alumnoId === alIncompleto.id)!;
    expect(sol.resumenC1.notaFinal).toBe(7);
    expect(sol.resumenC1.estado).toBe("APROBADO");
    expect(tomas.resumenC1.notaFinal).toBe(6);
    expect(tomas.resumenC1.estado).toBe("NO_APROBADO");

    // Editar contenido existente cambiando nombre y tipo a TP Grupal sin perder calificaciones
    await actualizarContenido(usuarioId, c1.id, {
      cursoId: curso.id,
      nombre: "Tema A Editado",
      fecha: `${anio}-04-12`,
      unidadId: u5.id,
      tipoActividadId: tpGrupal.id,
      napId: nap.id,
    });

    const grillaEditada = await obtenerGrillaCalificaciones(usuarioId, curso.id);
    const c1Editado = grillaEditada!.contenidosC1.find((c) => c.id === c1.id)!;
    expect(c1Editado.nombre).toBe("Tema A Editado");
    expect(c1Editado.tipoActividadNombre).toBe("TP Grupal");
    expect(c1Editado.tipoActividadId).toBe(tpGrupal.id);

    const solTrasEdicion = grillaEditada!.alumnos.find(
      (a) => a.alumnoId === alCompleto.id
    )!;
    expect(solTrasEdicion.notasPorContenido[c1.id]).toBe(6.0);
    expect(solTrasEdicion.resumenC1.notaFinal).toBe(7);
  });
});
