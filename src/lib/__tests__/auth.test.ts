import { describe, expect, it } from "vitest";
import {
  createSessionToken,
  validateAdminCredentials,
  verifySessionToken,
} from "@/lib/auth";

describe("Módulo de autenticación HMAC-SHA256", () => {
  const secret = "test_secret_de_al_menos_32_caracteres_123456";
  const sampleUser = { id: "user_123", login: "admin" };

  it("firma y verifica correctamente un token de sesión válido con uid y sub", async () => {
    const now = Date.UTC(2026, 5, 1, 12, 0, 0);
    const token = await createSessionToken(sampleUser, secret, now);
    const payload = await verifySessionToken(token, secret, now + 60_000);
    expect(payload?.uid).toBe("user_123");
    expect(payload?.sub).toBe("admin");
  });

  it("rechaza tokens con firma adulterada o secreto distinto", async () => {
    const token = await createSessionToken(sampleUser, secret);
    const tampered = `${token.slice(0, -2)}xx`;
    expect(await verifySessionToken(tampered, secret)).toBeNull();
    expect(await verifySessionToken(token, "otro_secreto_invalido")).toBeNull();
  });

  it("rechaza tokens expirados o sin uid", async () => {
    const now = Date.UTC(2026, 5, 1, 12, 0, 0);
    const token = await createSessionToken(sampleUser, secret, now);
    const eightDaysLater = now + 8 * 24 * 60 * 60 * 1000;
    expect(await verifySessionToken(token, secret, eightDaysLater)).toBeNull();

    const emptyUid = await createSessionToken({ id: "", login: "admin" }, secret, now);
    expect(await verifySessionToken(emptyUid, secret, now + 1000)).toBeNull();
  });

  it("valida credenciales de administrador correctamente", () => {
    const expected = { adminUsername: "admin", adminPassword: "MiClaveSegura123" };
    expect(validateAdminCredentials("admin", "MiClaveSegura123", expected)).toBe(true);
    expect(validateAdminCredentials(" admin ", "MiClaveSegura123", expected)).toBe(true);
    expect(validateAdminCredentials("admin", "incorrecta", expected)).toBe(false);
    expect(validateAdminCredentials("otro", "MiClaveSegura123", expected)).toBe(false);
  });
});
