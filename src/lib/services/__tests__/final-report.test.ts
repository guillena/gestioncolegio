import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import {
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
} from "@/lib/services/institutions-and-cycles";
import {
  crearAlumno,
  guardarDiaSinClase,
  obtenerGrillaAusencias,
  registrarAusencia,
} from "@/lib/services/attendance-tracking";
import {
  crearContenido,
  crearNapCurso,
  crearTipoActividad,
  guardarCalificacionCuatrimestreManual,
  registrarCalificacion,
} from "@/lib/services/contents-and-grading";
import {
  actualizarCursoInformeMeta,
  guardarInformeFinalAlumno,
  obtenerInformeFinalCurso,
} from "@/lib/services/final-report";

const suffix = `rep-${Date.now()}`;
let usuarioId = "";
let tipoId = "";

beforeAll(async () => {
  const u = await prisma.usuario.create({
    data: {
      nombre: "Test Rep",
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

describe("Servicio final-report", () => {
  it("consolida TEA/TEP, intensificación C1, CALIF. FINAL y cuenta únicamente AUSENTE", async () => {
    const inst = await crearInstitucion(usuarioId, { nombre: `Col Rep ${suffix}` });
    const anio = 2088;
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
      anioEscolar: "3ro",
      division: "1ra",
      materia: "Geografía III",
      horarios: [{ diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" }],
    });

    await actualizarCursoInformeMeta(usuarioId, curso.id, {
      preceptor: "Edith G.",
      clasesEfectivas: 20,
    });

    const tipo = await crearTipoActividad({ nombre: `EvalRep-${suffix}` });
    tipoId = tipo.id;
    const nap = await crearNapCurso(usuarioId, {
      cursoId: curso.id,
      codigo: "NAP 1",
      descripcion: "Análisis regional",
    });

    const c1 = await crearContenido(usuarioId, {
      cursoId: curso.id,
      nombre: "Tema C1",
      fecha: `${anio}-04-10`,
      unidadId: curso.unidades[0].id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });
    const c2 = await crearContenido(usuarioId, {
      cursoId: curso.id,
      nombre: "Tema C2",
      fecha: `${anio}-09-10`,
      unidadId: curso.unidades[1].id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });

    const al = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Abrego",
      nombre: "Nahiara",
      documento: "52194420",
    });

    await registrarCalificacion(usuarioId, {
      alumnoId: al.id,
      contenidoId: c1.id,
      nota: 6,
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: al.id,
      contenidoId: c2.id,
      nota: 9,
    });

    await registrarAusencia(usuarioId, {
      alumnoId: al.id,
      cursoId: curso.id,
      fecha: `${anio}-03-05`,
      tipo: "AUSENTE",
    });
    await registrarAusencia(usuarioId, {
      alumnoId: al.id,
      cursoId: curso.id,
      fecha: `${anio}-03-12`,
      tipo: "AUSENTE",
    });
    await registrarAusencia(usuarioId, {
      alumnoId: al.id,
      cursoId: curso.id,
      fecha: `${anio}-03-19`,
      tipo: "JUSTIFICADA",
    });
    await registrarAusencia(usuarioId, {
      alumnoId: al.id,
      cursoId: curso.id,
      fecha: `${anio}-03-26`,
      tipo: "TARDE",
    });

    await guardarInformeFinalAlumno(usuarioId, {
      alumnoId: al.id,
      intenC1: 7,
      observaciones: "Excelente progreso",
    });

    const informe = await obtenerInformeFinalCurso(usuarioId, curso.id);
    expect(informe).not.toBeNull();
    expect(informe!.curso.preceptor).toBe("Edith G.");
    expect(informe!.curso.clasesEfectivas).toBe(20);

    const [fila] = informe!.filas;
    expect(fila.documento).toBe("52194420");
    expect(fila.infInterm1).toBe("TEP");
    expect(fila.cuatrim1).toBe(6);
    expect(fila.infInterm2).toBe("TEA");
    expect(fila.cuatrim2).toBe(9);
    expect(fila.intenC1).toBe(7);
    expect(fila.califFinal).toBe(8);
    expect(fila.califDef).toBe(8);
    expect(fila.aprobadoEnCursada).toBe(true);
    expect(fila.inasC1).toBe(2);
    expect(fila.inasC2).toBe(0);
    expect(fila.porcentajeAsistencia).toBe(90);
    expect(fila.observaciones).toBe("Excelente progreso");

    // Verificar CI en INTEN 1° CUATRIM -> propaga CI a CALIF. FINAL y deshabilita aprobadoEnCursada
    await guardarInformeFinalAlumno(usuarioId, {
      alumnoId: al.id,
      intenC1: "ci",
      observaciones: "Continúa intensificando C1",
    });
    const informeConCi = await obtenerInformeFinalCurso(usuarioId, curso.id);
    const filaCi = informeConCi!.filas.find((f) => f.alumnoId === al.id)!;
    expect(filaCi.intenC1).toBe("CI");
    expect(filaCi.califFinal).toBe("CI");
    expect(filaCi.aprobadoEnCursada).toBe(false);
    expect(filaCi.califDef).toBeNull();

    // Restaurar nota numérica 7 en INTEN 1° CUATRIM
    await guardarInformeFinalAlumno(usuarioId, {
      alumnoId: al.id,
      intenC1: 7,
      observaciones: "Excelente progreso",
    });

    // Verificar TED cuando Calificación C1 es < 4 y propagación de override manual cuatrimestral
    const alTed = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "Zárate",
      nombre: "Bruno",
      documento: "53000111",
    });
    await registrarCalificacion(usuarioId, {
      alumnoId: alTed.id,
      contenidoId: c1.id,
      nota: 3.5,
    });

    let informeConTed = await obtenerInformeFinalCurso(usuarioId, curso.id);
    let filaBruno = informeConTed!.filas.find((f) => f.alumnoId === alTed.id)!;
    expect(filaBruno.cuatrim1).toBe(3.5);
    expect(filaBruno.infInterm1).toBe("TED");

    await guardarCalificacionCuatrimestreManual(usuarioId, {
      alumnoId: alTed.id,
      cuatrimestre: 1,
      nota: 7.5,
    });
    informeConTed = await obtenerInformeFinalCurso(usuarioId, curso.id);
    filaBruno = informeConTed!.filas.find((f) => f.alumnoId === alTed.id)!;
    expect(filaBruno.cuatrim1).toBe(7.5);
    expect(filaBruno.infInterm1).toBe("TEA");

    // Marcar el primer martes real de C1 (y registrarle un AUSENTE previo) como día sin clase
    const grillaC1 = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    const primerMartes = grillaC1!.fechas[0];
    await registrarAusencia(usuarioId, {
      alumnoId: al.id,
      cursoId: curso.id,
      fecha: primerMartes,
      tipo: "AUSENTE",
    });

    const sugeridasAntes = informe!.curso.clasesEfectivasSugeridas;
    await actualizarCursoInformeMeta(usuarioId, curso.id, {
      preceptor: "Edith G.",
      clasesEfectivas: null,
    });
    await guardarDiaSinClase(usuarioId, {
      cursoId: curso.id,
      fecha: primerMartes,
      motivo: "AUSENCIA_DOCENTE",
    });

    const informeSinClase = await obtenerInformeFinalCurso(usuarioId, curso.id);
    expect(informeSinClase!.curso.clasesEfectivasSugeridas).toBe(sugeridasAntes - 1);
    expect(informeSinClase!.curso.clasesEfectivas).toBe(sugeridasAntes - 1);
    // El AUSENTE del primerMartes se excluye, quedan solo las 2 ausentes previas
    expect(informeSinClase!.filas[0].inasC1).toBe(2);
  });
});
