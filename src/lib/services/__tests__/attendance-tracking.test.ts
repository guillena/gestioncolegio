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
  eliminarAusencia,
  eliminarDiaSinClase,
  guardarDiaSinClase,
  obtenerGrillaAusencias,
  registrarAusencia,
} from "@/lib/services/attendance-tracking";

const suffix = `att-${Date.now()}`;
let usuarioId = "";

beforeAll(async () => {
  const u = await prisma.usuario.create({
    data: {
      nombre: "Test Att",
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
});

describe("Servicio attendance-tracking", () => {
  it("genera fechas de cursada, registra y elimina ausencias A/J/T y calcula totales", async () => {
    const inst = await crearInstitucion(usuarioId, { nombre: `Col Att ${suffix}` });
    const anio = 2035;
    const ciclo = await crearCicloLectivo(usuarioId, {
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-03-31`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-08-31`,
    });

    const curso = await crearCurso(usuarioId, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "3ro",
      division: "1ra",
      materia: "Historia",
      horarios: [{ diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" }],
    });

    const al = await crearAlumno(usuarioId, {
      cursoId: curso.id,
      apellido: "López",
      nombre: "Ana",
    });
    const grilla0 = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    expect(grilla0!.fechas.length).toBeGreaterThanOrEqual(4);

    const f1 = grilla0!.fechas[0];
    const f2 = grilla0!.fechas[1];
    await registrarAusencia(usuarioId, {
      alumnoId: al.id,
      cursoId: curso.id,
      fecha: f1,
      tipo: "AUSENTE",
    });
    await registrarAusencia(usuarioId, {
      alumnoId: al.id,
      cursoId: curso.id,
      fecha: f2,
      tipo: "TARDE",
    });

    const grilla1 = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    expect(grilla1!.alumnos[0].totales).toEqual({
      ausentes: 1,
      justificadas: 0,
      tardes: 1,
    });

    await eliminarAusencia(usuarioId, al.id, f1);
    const grilla2 = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    expect(grilla2!.alumnos[0].totales).toEqual({
      ausentes: 0,
      justificadas: 0,
      tardes: 1,
    });

    // Días sin clase: marca f2 (que tiene TARDE), verifica exclusión no destructiva y bloqueo
    await guardarDiaSinClase(usuarioId, {
      cursoId: curso.id,
      fecha: f2,
      motivo: "AUSENCIA_DOCENTE",
      observacion: "Licencia médica",
    });
    const grillaSinClase = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    expect(grillaSinClase!.clasesEfectivas).toBe(grilla0!.fechas.length - 1);
    expect(grillaSinClase!.diasSinClase[f2]).toEqual({
      motivo: "AUSENCIA_DOCENTE",
      observacion: "Licencia médica",
    });
    expect(grillaSinClase!.alumnos[0].totales.tardes).toBe(0);

    // No permite registrar asistencia en un día sin clase
    await expect(
      registrarAusencia(usuarioId, {
        alumnoId: al.id,
        cursoId: curso.id,
        fecha: f2,
        tipo: "AUSENTE",
      })
    ).rejects.toThrow(/día sin clase/i);

    // Rechaza motivo inválido
    await expect(
      guardarDiaSinClase(usuarioId, {
        cursoId: curso.id,
        fecha: f1,
        motivo: "INEXISTENTE",
      })
    ).rejects.toThrow();

    // Restaurar clase recupera el conteo y la ausencia previa
    await eliminarDiaSinClase(usuarioId, curso.id, f2);
    const grillaRestaurada = await obtenerGrillaAusencias(usuarioId, curso.id, 1);
    expect(grillaRestaurada!.clasesEfectivas).toBe(grilla0!.fechas.length);
    expect(grillaRestaurada!.diasSinClase[f2]).toBeUndefined();
    expect(grillaRestaurada!.alumnos[0].totales.tardes).toBe(1);
  });
});
