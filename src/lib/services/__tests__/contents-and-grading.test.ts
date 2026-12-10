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
  eliminarCalificacion,
  guardarCalificacionCuatrimestreManual,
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
  it("calcula Calificación C1/C2 (máxima/mínima con vacíos = 0), Intermedio, Promedio exacto e invalida override manual al editar notas", async () => {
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

    const alTodasAprobadas = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Álvarez",
      nombre: "Sol",
    });
    const alUnaDesaprobada = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Benítez",
      nombre: "Tomás",
    });
    const alIncompleto = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Castro",
      nombre: "Mía",
    });

    // Sol: [7.0, 9.25] -> todas >= 7 -> Calificación = 9.25 (TEA), Promedio = 8.13
    await registrarCalificacion(usuarioId, {
      alumnoId: alTodasAprobadas.id,
      contenidoId: c1.id,
      nota: 7.0,
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: alTodasAprobadas.id,
      contenidoId: c2.id,
      nota: 9.25,
    });

    // Tomás: [6.0, 7.0] -> alguna < 7 -> Calificación = 6.0 (TEP), Promedio = 6.50
    await registrarCalificacion(usuarioId, {
      alumnoId: alUnaDesaprobada.id,
      contenidoId: c1.id,
      nota: 6.0,
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: alUnaDesaprobada.id,
      contenidoId: c2.id,
      nota: 7.0,
    });

    // Mía: [8.0, vacío] -> vacío cuenta como 0 -> Calificación = 0 (TED), Promedio = 4.00
    await registrarCalificacion(usuarioId, {
      alumnoId: alIncompleto.id,
      contenidoId: c1.id,
      nota: 8.0,
    });

    const grilla = await obtenerGrillaCalificaciones(usuarioId, curso.id);
    expect(grilla!.contenidosC1).toHaveLength(2);
    expect(grilla!.contenidosC2).toHaveLength(0);

    const sol = grilla!.alumnos.find((a) => a.alumnoId === alTodasAprobadas.id)!;
    const tomas = grilla!.alumnos.find((a) => a.alumnoId === alUnaDesaprobada.id)!;
    const mia = grilla!.alumnos.find((a) => a.alumnoId === alIncompleto.id)!;

    expect(sol.resumenC1.calificacion).toBe(9.25);
    expect(sol.resumenC1.intermedio).toBe("TEA");
    expect(sol.resumenC1.promedioExacto).toBe(8.13);

    expect(tomas.resumenC1.calificacion).toBe(6.0);
    expect(tomas.resumenC1.intermedio).toBe("TEP");
    expect(tomas.resumenC1.promedioExacto).toBe(6.5);

    expect(mia.resumenC1.calificacion).toBe(0);
    expect(mia.resumenC1.intermedio).toBe("TED");
    expect(mia.resumenC1.promedioExacto).toBe(4.0);

    // Override manual sobre Mía en C1 -> pasa a 7.50 (TEA)
    await guardarCalificacionCuatrimestreManual(usuarioId, {
      alumnoId: alIncompleto.id,
      cuatrimestre: 1,
      nota: 7.5,
    });

    const grillaManual = await obtenerGrillaCalificaciones(usuarioId, curso.id);
    const miaManual = grillaManual!.alumnos.find(
      (a) => a.alumnoId === alIncompleto.id
    )!;
    expect(miaManual.resumenC1.calificacion).toBe(7.5);
    expect(miaManual.resumenC1.esManual).toBe(true);
    expect(miaManual.resumenC1.intermedio).toBe("TEA");
    expect(miaManual.resumenC1.promedioExacto).toBe(4.0);

    // Editar/cargar una nota de contenido en C1 invalida el override manual y recalcula: [8.0, 5.5] -> 5.5 (TEP)
    await registrarCalificacion(usuarioId, {
      alumnoId: alIncompleto.id,
      contenidoId: c2.id,
      nota: 5.5,
    });

    const grillaRecalculada = await obtenerGrillaCalificaciones(
      usuarioId,
      curso.id
    );
    const miaRecalculada = grillaRecalculada!.alumnos.find(
      (a) => a.alumnoId === alIncompleto.id
    )!;
    expect(miaRecalculada.resumenC1.esManual).toBe(false);
    expect(miaRecalculada.resumenC1.calificacion).toBe(5.5);
    expect(miaRecalculada.resumenC1.intermedio).toBe("TEP");
    expect(miaRecalculada.resumenC1.promedioExacto).toBe(6.75);

    // Volver a poner override manual y eliminar una nota de contenido también invalida el override -> [8.0, vacío] -> 0 (TED)
    await guardarCalificacionCuatrimestreManual(usuarioId, {
      alumnoId: alIncompleto.id,
      cuatrimestre: 1,
      nota: 8.0,
    });
    await eliminarCalificacion(usuarioId, alIncompleto.id, c2.id);

    const grillaTrasBorrar = await obtenerGrillaCalificaciones(
      usuarioId,
      curso.id
    );
    const miaTrasBorrar = grillaTrasBorrar!.alumnos.find(
      (a) => a.alumnoId === alIncompleto.id
    )!;
    expect(miaTrasBorrar.resumenC1.esManual).toBe(false);
    expect(miaTrasBorrar.resumenC1.calificacion).toBe(0);
    expect(miaTrasBorrar.resumenC1.intermedio).toBe("TED");

    // Editar contenido existente dentro del mismo cuatrimestre cambiando nombre y tipo a TP Grupal sin perder calificaciones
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
      (a) => a.alumnoId === alTodasAprobadas.id
    )!;
    expect(solTrasEdicion.notasPorContenido[c1.id]).toBe(7.0);
    expect(solTrasEdicion.resumenC1.calificacion).toBe(9.25);
  });
});
