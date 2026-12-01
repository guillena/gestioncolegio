import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import {
  DomainConflictError,
  actualizarCicloLectivo,
  actualizarCurso,
  actualizarDocente,
  actualizarInstitucion,
  crearCicloLectivo,
  crearCurso,
  crearDocente,
  crearInstitucion,
  eliminarCicloLectivo,
  eliminarCurso,
  eliminarDocente,
  eliminarInstitucion,
} from "@/lib/services/institutions-and-cycles";

const suffix = `inst-${Date.now()}`;
const createdCursoIds: string[] = [];
const createdInstIds: string[] = [];
const createdCicloIds: string[] = [];
const createdDocIds: string[] = [];

afterAll(async () => {
  if (createdCursoIds.length > 0) {
    await prisma.curso.deleteMany({ where: { id: { in: createdCursoIds } } });
  }
  if (createdInstIds.length > 0) {
    await prisma.institucion.deleteMany({ where: { id: { in: createdInstIds } } });
  }
  if (createdCicloIds.length > 0) {
    await prisma.cicloLectivo.deleteMany({ where: { id: { in: createdCicloIds } } });
  }
  if (createdDocIds.length > 0) {
    await prisma.docente.deleteMany({ where: { id: { in: createdDocIds } } });
  }
});

describe("Servicio institutions-and-cycles (CRUD completo)", () => {
  it("soporta alta, edición y borrado seguro de colegios, ciclos, docentes y cursos con horarios", async () => {
    const inst = await crearInstitucion({ nombre: `Colegio ${suffix}` });
    createdInstIds.push(inst.id);

    const ultimoCiclo = await prisma.cicloLectivo.findFirst({
      orderBy: { anio: "desc" },
    });
    const anio = Math.min(2099, Math.max(2081, (ultimoCiclo?.anio ?? 2080) + 1));
    const ciclo = await crearCicloLectivo({
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-07-01`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-12-01`,
    });
    createdCicloIds.push(ciclo.id);

    const doc = await crearDocente({
      apellido: "Doc",
      nombre: "Inicial",
      email: `${suffix}@colegio.edu.ar`,
    });
    createdDocIds.push(doc.id);

    const docEditado = await actualizarDocente(doc.id, {
      apellido: "DocEdit",
      nombre: "Actualizado",
      email: `${suffix}@colegio.edu.ar`,
      legajo: "L-10",
    });
    expect(docEditado.apellido).toBe("DocEdit");

    const curso = await crearCurso({
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "2do",
      division: "2da",
      materia: "Geografía",
      docenteId: doc.id,
      horarios: [{ diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" }],
    });
    createdCursoIds.push(curso.id);
    expect(curso.unidades.map((u) => u.numero)).toEqual([1, 2, 3, 4]);

    // Editar curso y horarios
    const cursoEditado = await actualizarCurso(curso.id, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "2do",
      division: "2da",
      materia: "Geografía Americana",
      docenteId: doc.id,
      horarios: [
        { diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" },
        { diaSemana: 4, horaInicio: "14:00", horaFin: "16:00" },
      ],
    });
    expect(cursoEditado.materia).toBe("Geografía Americana");
    expect(cursoEditado.horarios).toHaveLength(2);

    // Eliminar docente deja curso intacto con docenteId = null
    await eliminarDocente(doc.id);
    const cursoSinDoc = await prisma.curso.findUnique({ where: { id: curso.id } });
    expect(cursoSinDoc?.docenteId).toBeNull();

    // Bloquea eliminar colegio y ciclo mientras tengan cursos
    await expect(eliminarInstitucion(inst.id)).rejects.toThrow(DomainConflictError);
    await expect(eliminarCicloLectivo(ciclo.id)).rejects.toThrow(DomainConflictError);

    // Editar colegio y ciclo
    const instEditada = await actualizarInstitucion(inst.id, {
      nombre: `Colegio Editado ${suffix}`,
    });
    expect(instEditada.nombre).toBe(`Colegio Editado ${suffix}`);

    const cicloEditado = await actualizarCicloLectivo(ciclo.id, {
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-07-10`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-12-05`,
    });
    expect(cicloEditado.c1Fin.toISOString().slice(0, 10)).toBe(`${anio}-07-10`);

    // Tras eliminar el curso, sí se pueden eliminar colegio y ciclo
    await eliminarCurso(curso.id);
    await eliminarInstitucion(inst.id);
    await eliminarCicloLectivo(ciclo.id);

    expect(await prisma.institucion.findUnique({ where: { id: inst.id } })).toBeNull();
    expect(await prisma.cicloLectivo.findUnique({ where: { id: ciclo.id } })).toBeNull();
  });
});
