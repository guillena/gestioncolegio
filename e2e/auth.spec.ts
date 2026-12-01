import { expect, test } from "@playwright/test";
import { loginAsAdminViaUI } from "./helpers/auth";

test.describe("Autenticación de administrador y protección de rutas/API", () => {
  test("redirige a /login sin sesión, bloquea PDF con 401, rechaza clave errónea, permite login y logout", async ({
    page,
    request,
  }) => {
    // 1. Sin sesión: página protegida redirige a /login
    await page.goto("/cursos");
    await expect(page).toHaveURL(/\/login/);

    // 2. Sin sesión: endpoint PDF responde 401
    const unauthPdf = await request.get("/api/cursos/cualquier-id/informe-final/pdf");
    expect(unauthPdf.status()).toBe(401);

    // 3. Credenciales incorrectas -> muestra alerta y permanece en /login
    await page.getByLabel("Usuario").fill("admin");
    await page.getByLabel("Contraseña").fill("clave-incorrecta");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText("incorrectos");

    // 4. Inicio de sesión válido
    await loginAsAdminViaUI(page);
    await page.goto("/cursos");
    await expect(page).toHaveURL(/\/cursos$/);

    // 5. Cerrar sesión
    if (test.info().project.name === "mobile") {
      await page.getByLabel("Abrir menú").click();
    }
    await page.getByLabel("Cerrar sesión").click();
    await expect(page).toHaveURL(/\/login$/);

    // 6. Tras logout vuelve a bloquear acceso a /cursos
    await page.goto("/cursos");
    await expect(page).toHaveURL(/\/login/);
  });
});
