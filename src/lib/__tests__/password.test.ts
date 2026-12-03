import { describe, expect, it } from "vitest";
import {
  hashPassword,
  MIGRATED_ADMIN_PLACEHOLDER_HASH,
  verifyPassword,
} from "../password";

describe("password (scrypt)", () => {
  it("genera hashes con salt aleatorio y verifica la contraseña correcta", async () => {
    const h1 = await hashPassword("ClaveSegura123");
    const h2 = await hashPassword("ClaveSegura123");

    expect(h1).toMatch(/^scrypt\$[a-f0-9]+\$[a-f0-9]+$/);
    expect(h1).not.toBe(h2);
    expect(await verifyPassword("ClaveSegura123", h1)).toBe(true);
    expect(await verifyPassword("ClaveSegura123", h2)).toBe(true);
  });

  it("rechaza contraseñas incorrectas, hashes malformados y el marcador migrado", async () => {
    const hash = await hashPassword("ClaveSegura123");
    expect(await verifyPassword("OtraClave", hash)).toBe(false);
    expect(await verifyPassword("ClaveSegura123", "formato-invalido")).toBe(false);
    expect(await verifyPassword("ClaveSegura123", MIGRATED_ADMIN_PLACEHOLDER_HASH)).toBe(false);
  });
});
