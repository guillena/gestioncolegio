import { expect, test } from "@playwright/test";
import { loginAsAdminViaUI } from "./helpers/auth";

test.describe("Autenticación de administrador y protección de rutas/API", () => {
  test("redirige a /login sin sesión, bloquea PDF con 401, rechaza clave errónea, permite login y logout", async ({
    page,
    request,
  }) => {
    // 1. Sin sesión: página protegida redirige a /login y muestra enlace a sinplanilla.com
    await page.goto("/cursos");
    await expect(page).toHaveURL(/\/login/);
    const landingLinkLogin = page.getByRole("link", { name: "Volver a sinplanilla.com" });
    await expect(landingLinkLogin).toBeVisible();
    await expect(landingLinkLogin).toHaveAttribute("href", "https://www.sinplanilla.com");
    await expect(landingLinkLogin).not.toHaveAttribute("target", "_blank");

    // 1b. También disponible en /registro
    await page.getByRole("link", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/registro$/);
    const landingLinkReg = page.getByRole("link", { name: "Volver a sinplanilla.com" });
    await expect(landingLinkReg).toBeVisible();
    await expect(landingLinkReg).toHaveAttribute("href", "https://www.sinplanilla.com");
    await expect(landingLinkReg).not.toHaveAttribute("target", "_blank");
    await page.goto("/login");

    // 2. Sin sesión: endpoint PDF responde 401
    const unauthPdf = await request.get("/api/cursos/cualquier-id/informe-final/pdf");
    expect(unauthPdf.status()).toBe(401);

    // 3. Credenciales incorrectas -> muestra alerta y permanece en /login
    await page.getByLabel("Usuario").fill("admin");
    await page.getByLabel("Contraseña", { exact: true }).fill("clave-incorrecta");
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
