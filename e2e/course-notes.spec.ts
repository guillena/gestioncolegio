import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Cuaderno de Notas por curso (TipTap + autoguardado + aislamiento)", () => {
  test("accede desde Inicio y pestaña Notas, aplica formato rico y checklist tildable, persiste al recargar y aísla entre cuentas", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const tag = `${Date.now()}_${test.info().project.name}`;

    // 1. Ingresar como admin e ir desde Inicio (/) en 1 clic a Notas del curso semilla
    await loginAsAdmin(page);
    await page.goto("/");

    const cursoRow = page
      .getByTestId("tus-cursos")
      .locator("article", { hasText: "2do 2da — Geografía" })
      .first();
    await expect(cursoRow.getByRole("link", { name: "Notas" })).toBeVisible();
    await cursoRow.getByRole("link", { name: "Notas" }).click();

    await expect(page).toHaveURL(/\/cursos\/([^/]+)\/notas$/, { timeout: 15000 });
    const match = page.url().match(/\/cursos\/([^/]+)\/notas$/);
    const adminCursoId = match![1];

    // Verificar que la 4.ª pestaña "Notas" está activa en CursoHeader
    const navCurso = page.getByRole("navigation", { name: "Secciones del curso" });
    await expect(navCurso.getByRole("link", { name: "Notas", exact: true })).toBeVisible();

    // 2. Esperar a que cargue el editor TipTap y limpiar el contenido previo
    const editor = page.getByTestId("notas-editor");
    await expect(editor).toBeVisible();
    await editor.click();
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace");

    // Título 2
    await page.getByLabel("Formato de texto").selectOption("h2");
    await page.keyboard.type(`Pendientes ${tag}`);
    await page.keyboard.press("Enter");

    // Negrita y Cursiva en párrafo normal
    await page.getByLabel("Negrita").click();
    await page.keyboard.type("Importante");
    await page.getByLabel("Negrita").click();
    await page.keyboard.type(" y ");
    await page.getByLabel("Cursiva").click();
    await page.keyboard.type("urgente");
    await page.getByLabel("Cursiva").click();
    await page.keyboard.press("Enter");

    // Lista con viñetas
    await page.getByLabel("Lista con viñetas").click();
    await page.keyboard.type("Traer mapas mudos");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");

    // Lista numerada
    await page.getByLabel("Lista numerada").click();
    await page.keyboard.type("Revisar carpetas");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");

    // Lista de tareas con casilla tildable
    await page.getByLabel("Lista de tareas").click();
    await page.keyboard.type(`Corregir TP ${tag}`);

    const checkbox = editor.locator('input[type="checkbox"]').first();
    await expect(checkbox).toBeVisible();
    await checkbox.click();

    // 3. Esperar confirmación de autoguardado ("Guardado") y recargar página
    await expect(checkbox).toBeChecked();
    await expect(page.getByTestId("notas-save-status")).toHaveText("Guardado", {
      timeout: 10000,
    });

    await page.reload();
    const editorRecargado = page.getByTestId("notas-editor");
    await expect(editorRecargado).toBeVisible();
    await expect(editorRecargado.locator("h2")).toContainText(`Pendientes ${tag}`);
    await expect(editorRecargado.locator("strong")).toContainText("Importante");
    await expect(editorRecargado.locator("em")).toContainText("urgente");
    await expect(editorRecargado).toContainText("Traer mapas mudos");
    await expect(editorRecargado).toContainText("Revisar carpetas");
    await expect(
      editorRecargado.locator('li[data-checked="true"]')
    ).toContainText(`Corregir TP ${tag}`);
    await expect(
      editorRecargado.locator('input[type="checkbox"]').first()
    ).toBeChecked();

    // 4. Verificar aislamiento: otra cuenta recibe 404 al intentar abrir /cursos/[id]/notas de admin
    await page.request.post("/api/auth/logout");
    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Otro",
        apellido: `Docente ${tag}`,
        login: `otro_notas_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio Aislado ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    const ajenoRes = await page.goto(`/cursos/${adminCursoId}/notas`);
    if (ajenoRes?.status() !== 404) {
      // Con loading.tsx activo, Next.js inicia streaming con 200 y resuelve en la pantalla 404 sin exponer datos
      await expect(page.getByRole("heading", { name: "404" })).toBeVisible({
        timeout: 15000,
      });
    }
    await expect(page.getByTestId("notas-editor")).toHaveCount(0);
    await expect(page.getByText(`Pendientes ${tag}`)).toHaveCount(0);
  });
});
