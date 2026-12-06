import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { validateAdminCredentials } from "@/lib/auth";
import {
  hashPassword,
  MIGRATED_ADMIN_PLACEHOLDER_HASH,
  verifyPassword,
} from "@/lib/password";

export class AccountValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AccountValidationError";
  }
}

export function normalizeLogin(login: string): string {
  return login.trim().toLowerCase();
}

function validateLoginFormat(login: string): string {
  const normalized = normalizeLogin(login);
  if (normalized.length < 3) {
    throw new AccountValidationError("El usuario (login) debe tener al menos 3 caracteres.");
  }
  if (/\s/.test(normalized)) {
    throw new AccountValidationError("El usuario (login) no puede contener espacios.");
  }
  return normalized;
}

function validatePasswordFormat(password: string) {
  if (!password || password.length < 6) {
    throw new AccountValidationError("La contraseña debe tener al menos 6 caracteres.");
  }
}

export async function registerAccount(input: {
  nombre: string;
  apellido: string;
  login: string;
  password: string;
  nombreColegio: string;
}) {
  const nombre = input.nombre.trim();
  const apellido = input.apellido.trim();
  const nombreColegio = input.nombreColegio.trim();

  if (!nombre) {
    throw new AccountValidationError("El nombre es obligatorio.");
  }
  if (!apellido) {
    throw new AccountValidationError("El apellido es obligatorio.");
  }
  if (!nombreColegio) {
    throw new AccountValidationError("El nombre del colegio es obligatorio.");
  }

  const login = validateLoginFormat(input.login);
  validatePasswordFormat(input.password);

  const existing = await prisma.usuario.findUnique({ where: { login } });
  if (existing) {
    throw new AccountValidationError("Ya existe un usuario registrado con ese login.");
  }

  const passwordHash = await hashPassword(input.password);
  const currentYear = new Date().getFullYear();

  try {
    return await prisma.$transaction(async (tx) => {
      const usuario = await tx.usuario.create({
        data: {
          nombre: `${nombre} ${apellido}`,
          login,
          passwordHash,
        },
        select: {
          id: true,
          nombre: true,
          login: true,
          createdAt: true,
        },
      });

      const institucion = await tx.institucion.create({
        data: {
          usuarioId: usuario.id,
          nombre: nombreColegio,
        },
      });

      const cicloLectivo = await tx.cicloLectivo.create({
        data: {
          usuarioId: usuario.id,
          anio: currentYear,
          c1Inicio: new Date(Date.UTC(currentYear, 2, 1)), // 01/03
          c1Fin: new Date(Date.UTC(currentYear, 6, 15)), // 15/07
          c2Inicio: new Date(Date.UTC(currentYear, 7, 1)), // 01/08
          c2Fin: new Date(Date.UTC(currentYear, 11, 15)), // 15/12
        },
      });

      const docente = await tx.docente.create({
        data: {
          usuarioId: usuario.id,
          nombre,
          apellido,
        },
      });

      return { usuario, institucion, cicloLectivo, docente };
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new AccountValidationError("Ya existe un usuario registrado con ese login.");
    }
    throw err;
  }
}

export async function authenticateUser(loginInput: string, password: string) {
  const login = normalizeLogin(loginInput);
  if (!login || !password) return null;

  const user = await prisma.usuario.findUnique({ where: { login } });
  if (!user) return null;

  if (user.passwordHash === MIGRATED_ADMIN_PLACEHOLDER_HASH) {
    if (!validateAdminCredentials(login, password)) {
      return null;
    }
    const newHash = await hashPassword(password);
    await prisma.usuario.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });
    return { id: user.id, nombre: user.nombre, login: user.login };
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return null;

  return { id: user.id, nombre: user.nombre, login: user.login };
}

export async function getUserProfile(usuarioId: string) {
  return prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: {
      id: true,
      nombre: true,
      login: true,
      createdAt: true,
    },
  });
}

export async function updateUserProfile(
  usuarioId: string,
  input: { nombre: string; login: string }
) {
  const nombre = input.nombre.trim();
  if (!nombre) {
    throw new AccountValidationError("El nombre es obligatorio.");
  }
  const login = validateLoginFormat(input.login);

  const conflict = await prisma.usuario.findFirst({
    where: { login, id: { not: usuarioId } },
    select: { id: true },
  });
  if (conflict) {
    throw new AccountValidationError("Ese usuario (login) ya está en uso por otra cuenta.");
  }

  try {
    return await prisma.usuario.update({
      where: { id: usuarioId },
      data: { nombre, login },
      select: {
        id: true,
        nombre: true,
        login: true,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new AccountValidationError("Ese usuario (login) ya está en uso por otra cuenta.");
    }
    throw err;
  }
}

export async function updateUserPassword(
  usuarioId: string,
  input: { passwordActual: string; passwordNueva: string; confirmacion: string }
) {
  if (!input.passwordActual) {
    throw new AccountValidationError("Ingresá tu contraseña actual.");
  }
  validatePasswordFormat(input.passwordNueva);
  if (input.passwordNueva !== input.confirmacion) {
    throw new AccountValidationError("La nueva contraseña y su confirmación no coinciden.");
  }

  const user = await prisma.usuario.findUnique({ where: { id: usuarioId } });
  if (!user) {
    throw new AccountValidationError("Cuenta no encontrada.");
  }

  let currentOk = false;
  if (user.passwordHash === MIGRATED_ADMIN_PLACEHOLDER_HASH) {
    currentOk = validateAdminCredentials(user.login, input.passwordActual);
  } else {
    currentOk = await verifyPassword(input.passwordActual, user.passwordHash);
  }

  if (!currentOk) {
    throw new AccountValidationError("La contraseña actual es incorrecta.");
  }

  const passwordHash = await hashPassword(input.passwordNueva);
  await prisma.usuario.update({
    where: { id: usuarioId },
    data: { passwordHash },
  });
}
