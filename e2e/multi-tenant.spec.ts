import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Multicolegio: registro, aislamiento entre cuentas y perfil propio", () => {
  test("registra usuario con colegio y ciclo automáticos, aísla datos/PDF de admin y permite editar nombre, login y contraseña", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const tag = `${Date.now()}_${test.info().project.name}`;
    const colegioNombre = `Colegio Propio ${tag}`;
    const loginInicial = `user_${tag}`.toLowerCase();
    const loginNuevo = `user_edit_${tag}`.toLowerCase();

    // 1. Obtener el ID de un curso perteneciente a admin para probar aislamiento cruzado
    await loginAsAdmin(page);
    await page.goto("/cursos");
    const cursoLink = page
      .locator('article a[href^="/cursos/"]')
      .first();
    await expect(cursoLink).toBeVisible();
    const href = await cursoLink.getAttribute("href");
    const adminCursoId = href!.split("/")[2];
    expect(adminCursoId).toBeTruthy();

    // Cerrar sesión de admin vía API
    const logoutRes = await page.request.post("/api/auth/logout");
    expect(logoutRes.ok()).toBeTruthy();

    // 2. Ir a /login y navegar a /registro
    await page.goto("/login");
    await page.getByRole("link", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/registro$/);

    // 3. Registrar cuenta nueva con colegio inicial y docente automático
    await page.getByLabel("Nombre", { exact: true }).fill("Docente");
    await page.getByLabel("Apellido", { exact: true }).fill(tag);
    await page.getByLabel("Nombre del colegio").fill(colegioNombre);
    await page.getByLabel("Usuario (login)").fill(loginInicial);
    await page.getByLabel("Contraseña", { exact: true }).fill("ClaveInicial123");
    await page.getByLabel("Confirmar contraseña").fill("ClaveInicial123");
    await page.getByRole("button", { name: "Registrarme" }).click();

    // Redirige autenticado a /cursos y preselecciona al único docente en Nuevo curso
    await expect(page).toHaveURL(/\/cursos$/, { timeout: 15000 });
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const selectedOptionText = await page
      .locator("#curso-docente option:checked")
      .textContent();
    expect(selectedOptionText).toBe(`${tag}, Docente`);
    await page.getByRole("button", { name: "Cancelar" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Verificar docente creado automáticamente en /docentes
    await page.goto("/docentes");
    await expect(page.getByText(`${tag}, Docente`)).toBeVisible();

    // 4. Verificar colegio inicial creado automáticamente y aislamiento respecto a admin
    await page.goto("/colegios");
    await expect(page.getByText(colegioNombre)).toBeVisible();
    await expect(page.getByText("EES N.º 12")).toHaveCount(0);

    // Verificar ciclo lectivo del año actual creado automáticamente
    await page.goto("/ciclos");
    const currentYear = String(new Date().getFullYear());
    await expect(page.getByText(`Ciclo Lectivo ${currentYear}`)).toBeVisible();

    // 5. Bloqueo de acceso directo al PDF y a la vista del curso de admin
    const pdfRes = await page.request.get(
      `/api/cursos/${adminCursoId}/informe-final/pdf`
    );
    expect(pdfRes.status()).toBe(404);

    const pageRes = await page.goto(`/cursos/${adminCursoId}/asistencias`);
    if (pageRes?.status() !== 404) {
      // Con loading.tsx activo, Next.js inicia streaming con 200 y resuelve en la pantalla 404 sin exponer datos
      await expect(page.getByRole("heading", { name: "404" })).toBeVisible({
        timeout: 15000,
      });
    }
    await expect(page.getByText("EES N.º 12")).toHaveCount(0);
    await expect(page.getByText("Geografía")).toHaveCount(0);

    // 6. Ir a Mi cuenta desde la navegación
    await page.goto("/cursos");
    if (test.info().project.name === "mobile") {
      await page.getByLabel("Abrir menú").click();
    }
    await page.getByRole("link", { name: "Mi cuenta" }).click();
    await expect(page).toHaveURL(/\/cuenta$/, { timeout: 15000 });

    // 7. Editar nombre y login
    await page.getByLabel("Nombre completo").fill(`Editado ${tag}`);
    await page.getByLabel("Usuario (login)").fill(loginNuevo);
    await page.getByRole("button", { name: "Guardar datos" }).click();
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)').first()
    ).toContainText("actualizados correctamente");

    // 8. Cambiar contraseña
    await page.getByLabel("Contraseña actual").fill("ClaveInicial123");
    await page.getByLabel("Nueva contraseña", { exact: true }).fill("ClaveNueva456");
    await page.getByLabel("Confirmar nueva contraseña").fill("ClaveNueva456");
    await page.getByRole("button", { name: "Actualizar contraseña" }).click();
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)').last()
    ).toContainText("Contraseña actualizada");

    // 9. Cerrar sesión e iniciar sesión con el nuevo login y la nueva contraseña
    if (test.info().project.name === "mobile") {
      await page.getByLabel("Abrir menú").click();
    }
    await page.getByLabel("Cerrar sesión").click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel("Usuario").fill(loginNuevo);
    await page.getByLabel("Contraseña", { exact: true }).fill("ClaveNueva456");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/\/$/, { timeout: 15000 });

    // Confirmar que conserva su colegio
    await page.goto("/colegios");
    await expect(page.getByText(colegioNombre)).toBeVisible();
  });
});
