import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import {
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
} from "@/lib/services/institutions-and-cycles";
import {
  guardarNotasCurso,
  obtenerNotasCurso,
} from "@/lib/services/course-notes";
import { ForbiddenResourceError } from "@/lib/services/ownership";

const suffix = `notes-${Date.now()}`;
let usuarioAId = "";
let usuarioBId = "";

beforeAll(async () => {
  const [uA, uB] = await Promise.all([
    prisma.usuario.create({
      data: {
        nombre: "Docente A",
        login: `notes_a_${suffix}`,
        passwordHash: await hashPassword("TestPass123"),
      },
    }),
    prisma.usuario.create({
      data: {
        nombre: "Docente B",
        login: `notes_b_${suffix}`,
        passwordHash: await hashPassword("TestPass123"),
      },
    }),
  ]);
  usuarioAId = uA.id;
  usuarioBId = uB.id;
});

afterAll(async () => {
  const ids = [usuarioAId, usuarioBId].filter(Boolean);
  if (ids.length > 0) {
    await prisma.curso.deleteMany({
      where: { institucion: { usuarioId: { in: ids } } },
    });
    await prisma.usuario.deleteMany({ where: { id: { in: ids } } });
  }
});

describe("Servicio course-notes (persistencia, sanitización y aislamiento)", () => {
  it("guarda y recupera notas sanitizadas por curso y bloquea acceso desde otra cuenta", async () => {
    const inst = await crearInstitucion(usuarioAId, {
      nombre: `Col Notas ${suffix}`,
    });
    const ciclo = await crearCicloLectivo(usuarioAId, {
      anio: 2095,
      c1Inicio: "2095-03-01",
      c1Fin: "2095-07-01",
      c2Inicio: "2095-08-01",
      c2Fin: "2095-12-01",
    });
    const curso = await crearCurso(usuarioAId, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "4°",
      division: "A",
      materia: "Historia",
    });

    const inicial = await obtenerNotasCurso(usuarioAId, curso.id);
    expect(inicial?.notas).toBe("");

    const guardada = await guardarNotasCurso(
      usuarioAId,
      curso.id,
      '<h2>Pendientes</h2><script>bad()</script><ul><li><p>Traer línea de tiempo</p></li></ul>'
    );
    expect(guardada.notas).toBe(
      "<h2>Pendientes</h2><ul><li><p>Traer línea de tiempo</p></li></ul>"
    );
    expect(guardada.notasUpdatedAtIso).toBeTruthy();

    const leida = await obtenerNotasCurso(usuarioAId, curso.id);
    expect(leida?.notas).toBe(guardada.notas);

    // Aislamiento: usuarioB no puede leer ni modificar las notas del curso de usuarioA
    expect(await obtenerNotasCurso(usuarioBId, curso.id)).toBeNull();
    await expect(
      guardarNotasCurso(usuarioBId, curso.id, "<p>Intruso</p>")
    ).rejects.toThrow(ForbiddenResourceError);
  });
});
