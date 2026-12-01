import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import {
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
} from "@/lib/services/institutions-and-cycles";
import {
  crearAlumno,
  eliminarAusencia,
  obtenerGrillaAusencias,
  registrarAusencia,
} from "@/lib/services/attendance-tracking";

const suffix = `att-${Date.now()}`;
let cursoId = "";
let instId = "";
let cicloId = "";

afterAll(async () => {
  if (cursoId) await prisma.curso.deleteMany({ where: { id: cursoId } });
  if (instId) await prisma.institucion.deleteMany({ where: { id: instId } });
  if (cicloId) await prisma.cicloLectivo.deleteMany({ where: { id: cicloId } });
});

describe("Servicio attendance-tracking", () => {
  it("genera fechas de cursada, registra y elimina ausencias A/J/T y calcula totales", async () => {
    const inst = await crearInstitucion({ nombre: `Col Att ${suffix}` });
    instId = inst.id;

    const anio = 2030 + Math.floor(Math.random() * 9);
    const ciclo = await crearCicloLectivo({
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-03-31`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-08-31`,
    });
    cicloId = ciclo.id;

    const curso = await crearCurso({
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "3ro",
      division: "1ra",
      materia: "Historia",
      horarios: [{ diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" }],
    });
    cursoId = curso.id;

    const al = await crearAlumno({ cursoId: curso.id, apellido: "López", nombre: "Ana" });
    const grilla0 = await obtenerGrillaAusencias(curso.id, 1);
    expect(grilla0!.fechas.length).toBeGreaterThanOrEqual(4);

    const f1 = grilla0!.fechas[0];
    const f2 = grilla0!.fechas[1];
    await registrarAusencia({ alumnoId: al.id, cursoId: curso.id, fecha: f1, tipo: "AUSENTE" });
    await registrarAusencia({ alumnoId: al.id, cursoId: curso.id, fecha: f2, tipo: "TARDE" });

    const grilla1 = await obtenerGrillaAusencias(curso.id, 1);
    expect(grilla1!.alumnos[0].totales).toEqual({ ausentes: 1, justificadas: 0, tardes: 1 });

    await eliminarAusencia(al.id, f1);
    const grilla2 = await obtenerGrillaAusencias(curso.id, 1);
    expect(grilla2!.alumnos[0].totales).toEqual({ ausentes: 0, justificadas: 0, tardes: 1 });
  });
});
