import { afterEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import {
  AccountValidationError,
  authenticateUser,
  registerAccount,
  updateUserPassword,
  updateUserProfile,
} from "../accounts";
import {
  crearCurso,
  eliminarCurso,
  listarInstituciones,
  obtenerCursoDetalle,
} from "../institutions-and-cycles";
import { obtenerInformeFinalCurso } from "../final-report";
import { ForbiddenResourceError } from "../ownership";

describe("accounts service (registro atómico, auth BD, perfil y unicidad por usuario)", () => {
  const createdUserIds: string[] = [];

  afterEach(async () => {
    if (createdUserIds.length > 0) {
      await prisma.curso.deleteMany({
        where: { institucion: { usuarioId: { in: createdUserIds } } },
      });
      await prisma.usuario.deleteMany({
        where: { id: { in: createdUserIds } },
      });
      createdUserIds.length = 0;
    }
  });

  it("crea usuario, colegio inicial y ciclo lectivo actual en una transacción y permite logins independientes", async () => {
    const tag = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const colegioNombre = `Colegio Compartido ${tag}`;

    const regA = await registerAccount({
      nombre: "Ana",
      apellido: "Directora",
      login: `Ana_${tag}`,
      password: "Password123",
      nombreColegio: colegioNombre,
    });
    createdUserIds.push(regA.usuario.id);

    expect(regA.usuario.nombre).toBe("Ana Directora");
    expect(regA.usuario.login).toBe(`ana_${tag}`);
    expect(regA.institucion.nombre).toBe(colegioNombre);
    expect(regA.institucion.usuarioId).toBe(regA.usuario.id);
    expect(regA.cicloLectivo.anio).toBe(new Date().getFullYear());
    expect(regA.cicloLectivo.usuarioId).toBe(regA.usuario.id);
    expect(regA.docente.nombre).toBe("Ana");
    expect(regA.docente.apellido).toBe("Directora");
    expect(regA.docente.usuarioId).toBe(regA.usuario.id);

    // Otro usuario puede tener exactamente el mismo nombre de colegio y mismo año de ciclo lectivo
    const regB = await registerAccount({
      nombre: "Bruno",
      apellido: "Director",
      login: `bruno_${tag}`,
      password: "Password456",
      nombreColegio: colegioNombre,
    });
    createdUserIds.push(regB.usuario.id);

    expect(regB.institucion.nombre).toBe(colegioNombre);
    expect(regB.cicloLectivo.anio).toBe(new Date().getFullYear());

    // Login duplicado (case-insensitive) se rechaza
    await expect(
      registerAccount({
        nombre: "Duplicado",
        apellido: "Test",
        login: `ANA_${tag}`,
        password: "Password123",
        nombreColegio: "Otro Colegio",
      })
    ).rejects.toThrow(AccountValidationError);

    // Autenticación
    const ok = await authenticateUser(`ANA_${tag}`, "Password123");
    expect(ok?.id).toBe(regA.usuario.id);
    expect(await authenticateUser(`ana_${tag}`, "Incorrecta")).toBeNull();

    // Actualización de perfil (nombre + login)
    const updated = await updateUserProfile(regA.usuario.id, {
      nombre: "Ana Actualizada",
      login: `ana_nueva_${tag}`,
    });
    expect(updated.nombre).toBe("Ana Actualizada");
    expect(updated.login).toBe(`ana_nueva_${tag}`);

    // No puede tomar el login de Bruno
    await expect(
      updateUserProfile(regA.usuario.id, {
        nombre: "Ana",
        login: `bruno_${tag}`,
      })
    ).rejects.toThrow(AccountValidationError);

    // Cambio de contraseña
    await expect(
      updateUserPassword(regA.usuario.id, {
        passwordActual: "MalClave",
        passwordNueva: "NuevaClave789",
        confirmacion: "NuevaClave789",
      })
    ).rejects.toThrow(AccountValidationError);

    await updateUserPassword(regA.usuario.id, {
      passwordActual: "Password123",
      passwordNueva: "NuevaClave789",
      confirmacion: "NuevaClave789",
    });

    expect(await authenticateUser(`ana_nueva_${tag}`, "Password123")).toBeNull();
    expect((await authenticateUser(`ana_nueva_${tag}`, "NuevaClave789"))?.id).toBe(
      regA.usuario.id
    );
  });

  it("aísla completamente los recursos entre dos cuentas distintas", async () => {
    const tag = `iso_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const regA = await registerAccount({
      nombre: "Usuario",
      apellido: "A",
      login: `usr_a_${tag}`,
      password: "Password123",
      nombreColegio: `Colegio A ${tag}`,
    });
    const regB = await registerAccount({
      nombre: "Usuario",
      apellido: "B",
      login: `usr_b_${tag}`,
      password: "Password123",
      nombreColegio: `Colegio B ${tag}`,
    });
    createdUserIds.push(regA.usuario.id, regB.usuario.id);

    const cursoA = await crearCurso(regA.usuario.id, {
      institucionId: regA.institucion.id,
      cicloLectivoId: regA.cicloLectivo.id,
      anioEscolar: "1ro",
      division: "A",
      materia: "Matemática",
    });

    const instsB = await listarInstituciones(regB.usuario.id);
    expect(instsB.map((i) => i.nombre)).toEqual([`Colegio B ${tag}`]);

    // Usuario B no puede consultar ni modificar el curso de Usuario A
    expect(await obtenerCursoDetalle(regB.usuario.id, cursoA.id)).toBeNull();
    expect(await obtenerInformeFinalCurso(regB.usuario.id, cursoA.id)).toBeNull();
    await expect(eliminarCurso(regB.usuario.id, cursoA.id)).rejects.toThrow(
      ForbiddenResourceError
    );
  });
});
