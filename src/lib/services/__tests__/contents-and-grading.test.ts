import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import {
  DomainConflictError,
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
} from "@/lib/services/institutions-and-cycles";
import { crearAlumno } from "@/lib/services/attendance-tracking";
import {
  agregarSiguienteUnidadCurso,
  crearContenido,
  crearNapCurso,
  crearTipoActividad,
  obtenerGrillaCalificaciones,
  registrarCalificacion,
} from "@/lib/services/contents-and-grading";

const suffix = `cont-${Date.now()}`;
let cursoId = "";
let instId = "";
let cicloId = "";
let tipoId = "";

afterAll(async () => {
  if (cursoId) await prisma.curso.deleteMany({ where: { id: cursoId } });
  if (tipoId) await prisma.tipoActividad.deleteMany({ where: { id: tipoId } });
  if (instId) await prisma.institucion.deleteMany({ where: { id: instId } });
  if (cicloId) await prisma.cicloLectivo.deleteMany({ where: { id: cicloId } });
});

describe("Servicio contents-and-grading", () => {
  it("crea unidad V, tipo único, NAP, deduce C1/C2 por fecha y aplica redondeo .50 completo vs incompleto", async () => {
    const inst = await crearInstitucion({ nombre: `Col Cont ${suffix}` });
    instId = inst.id;

    const anio = 2090 + Math.floor(Math.random() * 9);
    const ciclo = await crearCicloLectivo({
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-07-01`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-12-01`,
    });
    cicloId = ciclo.id;

    const curso = await crearCurso({
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "2do",
      division: "2da",
      materia: "Geografía",
    });
    cursoId = curso.id;

    const u5 = await agregarSiguienteUnidadCurso(curso.id);
    expect(u5.romano).toBe("V");

    const tipo = await crearTipoActividad({ nombre: `Taller ${suffix}` });
    tipoId = tipo.id;
    await expect(
      crearTipoActividad({ nombre: `taller ${suffix}` })
    ).rejects.toThrow(DomainConflictError);

    const nap = await crearNapCurso({
      cursoId: curso.id,
      codigo: "NAP 1",
      descripcion: "Mapas temáticos",
    });

    const c1 = await crearContenido({
      cursoId: curso.id,
      nombre: "Tema A",
      fecha: `${anio}-04-10`,
      unidadId: u5.id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });
    const c2 = await crearContenido({
      cursoId: curso.id,
      nombre: "Tema B",
      fecha: `${anio}-05-10`,
      unidadId: u5.id,
      tipoActividadId: tipo.id,
      napId: nap.id,
    });

    const alCompleto = await crearAlumno({
      cursoId: curso.id,
      apellido: "Álvarez",
      nombre: "Sol",
    });
    const alIncompleto = await crearAlumno({
      cursoId: curso.id,
      apellido: "Benítez",
      nombre: "Tomás",
    });

    // Sol: 6.00 y 7.00 -> prom 6.50 completo -> 7 APROBADO
    await registrarCalificacion({ alumnoId: alCompleto.id, contenidoId: c1.id, nota: 6.0 });
    await registrarCalificacion({ alumnoId: alCompleto.id, contenidoId: c2.id, nota: 7.0 });

    // Tomás: solo 6.50 en c1 -> prom 6.50 incompleto -> 6 NO_APROBADO
    await registrarCalificacion({ alumnoId: alIncompleto.id, contenidoId: c1.id, nota: 6.5 });

    const grilla = await obtenerGrillaCalificaciones(curso.id);
    expect(grilla!.contenidosC1).toHaveLength(2);
    expect(grilla!.contenidosC2).toHaveLength(0);

    const sol = grilla!.alumnos.find((a) => a.alumnoId === alCompleto.id)!;
    const tomas = grilla!.alumnos.find((a) => a.alumnoId === alIncompleto.id)!;
    expect(sol.resumenC1.notaFinal).toBe(7);
    expect(sol.resumenC1.estado).toBe("APROBADO");
    expect(tomas.resumenC1.notaFinal).toBe(6);
    expect(tomas.resumenC1.estado).toBe("NO_APROBADO");
  });
});
