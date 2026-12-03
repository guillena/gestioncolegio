import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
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
let usuarioId = "";

beforeAll(async () => {
  const u = await prisma.usuario.create({
    data: {
      nombre: "Test Inst",
      login: `test_${suffix}`,
      passwordHash: await hashPassword("TestPass123"),
    },
  });
  usuarioId = u.id;
});

afterAll(async () => {
  if (usuarioId) {
    await prisma.usuario.deleteMany({ where: { id: usuarioId } });
  }
});

describe("Servicio institutions-and-cycles (CRUD completo)", () => {
  it("soporta alta, edición y borrado seguro de colegios, ciclos, docentes y cursos con horarios", async () => {
    const inst = await crearInstitucion(usuarioId, { nombre: `Colegio ${suffix}` });
    const anio = 2081;
    const ciclo = await crearCicloLectivo(usuarioId, {
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-07-01`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-12-01`,
    });

    const doc = await crearDocente(usuarioId, {
      apellido: "Doc",
      nombre: "Inicial",
      email: `${suffix}@colegio.edu.ar`,
    });

    const docEditado = await actualizarDocente(usuarioId, doc.id, {
      apellido: "DocEdit",
      nombre: "Actualizado",
      email: `${suffix}@colegio.edu.ar`,
      legajo: "L-10",
    });
    expect(docEditado.apellido).toBe("DocEdit");

    const curso = await crearCurso(usuarioId, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "2do",
      division: "2da",
      materia: "Geografía",
      docenteId: doc.id,
      horarios: [{ diaSemana: 2, horaInicio: "15:15", horaFin: "17:15" }],
    });
    expect(curso.unidades.map((u) => u.numero)).toEqual([1, 2, 3, 4]);

    // Editar curso y horarios
    const cursoEditado = await actualizarCurso(usuarioId, curso.id, {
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
    await eliminarDocente(usuarioId, doc.id);
    const cursoSinDoc = await prisma.curso.findUnique({ where: { id: curso.id } });
    expect(cursoSinDoc?.docenteId).toBeNull();

    // Bloquea eliminar colegio y ciclo mientras tengan cursos
    await expect(eliminarInstitucion(usuarioId, inst.id)).rejects.toThrow(
      DomainConflictError
    );
    await expect(eliminarCicloLectivo(usuarioId, ciclo.id)).rejects.toThrow(
      DomainConflictError
    );

    // Editar colegio y ciclo
    const instEditada = await actualizarInstitucion(usuarioId, inst.id, {
      nombre: `Colegio Editado ${suffix}`,
    });
    expect(instEditada.nombre).toBe(`Colegio Editado ${suffix}`);

    const cicloEditado = await actualizarCicloLectivo(usuarioId, ciclo.id, {
      anio,
      c1Inicio: `${anio}-03-01`,
      c1Fin: `${anio}-07-10`,
      c2Inicio: `${anio}-08-01`,
      c2Fin: `${anio}-12-05`,
    });
    expect(cicloEditado.c1Fin.toISOString().slice(0, 10)).toBe(`${anio}-07-10`);

    // Tras eliminar el curso, sí se pueden eliminar colegio y ciclo
    await eliminarCurso(usuarioId, curso.id);
    await eliminarInstitucion(usuarioId, inst.id);
    await eliminarCicloLectivo(usuarioId, ciclo.id);

    expect(await prisma.institucion.findUnique({ where: { id: inst.id } })).toBeNull();
    expect(await prisma.cicloLectivo.findUnique({ where: { id: ciclo.id } })).toBeNull();
  });
});
