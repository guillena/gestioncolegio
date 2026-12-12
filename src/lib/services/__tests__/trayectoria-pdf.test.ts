import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { crearAlumno } from "@/lib/services/attendance-tracking";
import {
  crearContenido,
  crearNapCurso,
  listarTiposActividad,
  registrarCalificacion,
} from "@/lib/services/contents-and-grading";
import {
  crearCicloLectivo,
  crearCurso,
  crearInstitucion,
} from "@/lib/services/institutions-and-cycles";
import { obtenerTrayectoriaAlumno } from "@/lib/services/trayectoria";
import { generarPdfTrayectoriaAlumno } from "@/lib/services/trayectoria-pdf";

const suffix = `tpdf_${Date.now()}`;
let ownerId = "";
let otherId = "";

beforeAll(async () => {
  const [u1, u2] = await Promise.all([
    prisma.usuario.create({
      data: {
        nombre: "Docente Trayectoria",
        login: `doc_tray_${suffix}`,
        passwordHash: await hashPassword("ClaveSegura123"),
      },
    }),
    prisma.usuario.create({
      data: {
        nombre: "Otro Docente",
        login: `otro_tray_${suffix}`,
        passwordHash: await hashPassword("ClaveSegura123"),
      },
    }),
  ]);
  ownerId = u1.id;
  otherId = u2.id;
});

afterAll(async () => {
  for (const uid of [ownerId, otherId]) {
    if (uid) {
      await prisma.curso.deleteMany({
        where: { institucion: { usuarioId: uid } },
      });
      await prisma.usuario.deleteMany({ where: { id: uid } });
    }
  }
});

describe("Servicio trayectoria y trayectoria-pdf", () => {
  it("arma el detalle por cuatrimestre (adeuda, desaprobo, aprobado), genera PDF válido y aísla por propietario", async () => {
    const inst = await crearInstitucion(ownerId, {
      nombre: `Colegio Tray ${suffix}`,
    });
    const ciclo = await crearCicloLectivo(ownerId, {
      anio: 2026,
      c1Inicio: "2026-03-01",
      c1Fin: "2026-07-15",
      c2Inicio: "2026-08-01",
      c2Fin: "2026-12-15",
    });

    const curso = await crearCurso(ownerId, {
      institucionId: inst.id,
      cicloLectivoId: ciclo.id,
      anioEscolar: "3°",
      division: "A",
      materia: "Historia",
      horarios: [{ diaSemana: 2, horaInicio: "08:00", horaFin: "10:00" }],
    });

    const alumno = await crearAlumno(ownerId, {
      cursoId: curso.id,
      apellido: "Acosta",
      nombre: "Valentina",
      documento: "50123456",
    });

    const tipos = await listarTiposActividad();
    const nap = await crearNapCurso(ownerId, {
      cursoId: curso.id,
      codigo: "NAP 1",
      descripcion: "Procesos históricos",
    });

    const unidadId = curso.unidades[0].id;
    const tipoId = tipos[0].id;

    const cAdeuda = await crearContenido(ownerId, {
      cursoId: curso.id,
      nombre: "TP Revolución",
      fecha: "2026-06-10",
      unidadId,
      tipoActividadId: tipoId,
      napId: nap.id,
    });
    const cDesap = await crearContenido(ownerId, {
      cursoId: curso.id,
      nombre: "Evaluación Parcial",
      fecha: "2026-05-10",
      unidadId,
      tipoActividadId: tipoId,
      napId: nap.id,
    });
    const cAprob = await crearContenido(ownerId, {
      cursoId: curso.id,
      nombre: "Mapa Conceptual",
      fecha: "2026-04-10",
      unidadId,
      tipoActividadId: tipoId,
      napId: nap.id,
    });

    await registrarCalificacion(ownerId, {
      alumnoId: alumno.id,
      contenidoId: cDesap.id,
      nota: 4.5,
    });
    await registrarCalificacion(ownerId, {
      alumnoId: alumno.id,
      contenidoId: cAprob.id,
      nota: 9,
    });

    const detalle = await obtenerTrayectoriaAlumno(ownerId, curso.id, alumno.id);
    expect(detalle).not.toBeNull();
    expect(detalle!.cuatrimestre1.adeuda.map((x) => x.id)).toEqual([cAdeuda.id]);
    expect(detalle!.cuatrimestre1.desaprobo.map((x) => x.id)).toEqual([
      cDesap.id,
    ]);
    expect(detalle!.cuatrimestre1.aprobado.map((x) => x.id)).toEqual([
      cAprob.id,
    ]);

    const pdf = await generarPdfTrayectoriaAlumno(ownerId, curso.id, alumno.id);
    expect(pdf).not.toBeNull();
    expect(pdf!.buffer.subarray(0, 5).toString("utf8")).toBe("%PDF-");
    expect(pdf!.filename).toContain("trayectoria_Acosta_Valentina");

    // Aislamiento multi-tenant: usuario ajeno recibe null (404 en API)
    const ajeno = await generarPdfTrayectoriaAlumno(
      otherId,
      curso.id,
      alumno.id
    );
    expect(ajeno).toBeNull();
  });
});
