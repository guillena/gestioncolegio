import ExcelJS from "exceljs";
import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

async function buildTestWorkbook(tag: string): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();

  // Hoja 1: mezcla 2 cursos -> debe mostrar error
  const wsMix = wb.addWorksheet("VariosCursos");
  wsMix.addRow(["Curso", "Apellido", "Nombre", "DNI"]);
  wsMix.addRow(["2do 1ra", `MixA-${tag}`, "Uno", "60000001"]);
  wsMix.addRow(["2do 2da", `MixB-${tag}`, "Dos", "60000002"]);

  // Hoja 2: un solo curso, incluye duplicado del seed (Gómez, María) + 1 alumno nuevo con DNI único
  const dniUnico = String(Date.now()).slice(-8);
  const wsOk = wb.addWorksheet("2do 2da");
  wsOk.addRow(["Apellido", "Nombre", "DNI"]);
  wsOk.addRow(["Gómez", "María", ""]);
  wsOk.addRow([`Imp-${tag}`, "Valentina", dniUnico]);

  return Buffer.from(await wb.xlsx.writeBuffer());
}

test.describe("Importación de alumnos desde Excel (.xlsx)", () => {
  test("bloquea endpoints sin sesión, valida curso único, permite elegir hoja, editar alumno e importar", async ({
    page,
    request,
  }) => {
    test.setTimeout(60000);
    const tag = `${Date.now()}-${test.info().project.name}`;

    // 1. Sin sesión -> 401
    const unauthPreview = await request.post("/api/cursos/x/alumnos/importar/preview");
    expect(unauthPreview.status()).toBe(401);
    const unauthImport = await request.post("/api/cursos/x/alumnos/importar", {
      data: { alumnos: [] },
    });
    expect(unauthImport.status()).toBe(401);

    // 2. Con sesión -> ir al curso semilla en Asistencias
    await loginAsAdmin(page);
    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });

    // Abrir modal Importar alumnos (verificando icono sin texto visible y tooltip al posarse encima)
    const btnImportarAsist = page.getByTestId("btn-importar-alumnos");
    await expect(btnImportarAsist).toHaveText("");
    await btnImportarAsist.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Importar alumnos");
    await btnImportarAsist.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("un solo curso");
    await expect(
      dialog.getByRole("link", { name: /Descargar plantilla/i })
    ).toBeVisible();

    // Subir archivo multi-hoja: la primera hoja ("VariosCursos") debe dar error
    const xlsxBuffer = await buildTestWorkbook(tag);
    await dialog.getByLabel("Seleccionar archivo Excel").setInputFiles({
      name: "alumnos.xlsx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      buffer: xlsxBuffer,
    });

    await expect(
      dialog.locator('[role="alert"]')
    ).toContainText(/más de un curso/i, { timeout: 10000 });

    // Cambiar a la hoja válida "2do 2da"
    await dialog.getByLabel("Hoja del Excel").selectOption("2do 2da");
    await expect(dialog.getByTestId("import-preview")).toBeVisible({ timeout: 10000 });

    // Fila 1 (Gómez, María) es duplicada -> destildada por defecto
    await expect(dialog.getByLabel("Incluir fila 1")).not.toBeChecked();
    await expect(dialog.getByTestId("import-row-0")).toContainText("Ya existe");

    // Fila 2 (nueva) -> tildada por defecto; la editamos inline antes de confirmar
    await expect(dialog.getByLabel("Incluir fila 2")).toBeChecked();
    await dialog.getByLabel("Nombre fila 2").fill("Valentina Editada");

    // Confirmar importación (1 alumno)
    await dialog.getByRole("button", { name: /Confirmar importación \(1\)/ }).click();
    await expect(dialog.getByTestId("import-success")).toContainText(
      "Se importaron 1 alumno correctamente"
    );
    await dialog.getByRole("button", { name: "Cerrar", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Verificar visibilidad en Asistencias
    await expect(
      page.locator(`text=Imp-${tag}, Valentina Editada >> visible=true`).first()
    ).toBeVisible({ timeout: 10000 });

    // Verificar visibilidad y botones icono con tooltip para Importar alumnos y Agregar alumno en Calificaciones
    await page
      .getByRole("navigation", { name: "Secciones del curso" })
      .getByRole("link", { name: "Calificaciones", exact: true })
      .click();
    await expect(page).toHaveURL(/\/calificaciones$/, { timeout: 15000 });
    const btnImportarCalif = page.getByTestId("btn-importar-alumnos");
    const btnAgregarCalif = page.getByTestId("btn-agregar-alumno");
    await expect(btnImportarCalif).toBeVisible();
    await expect(btnImportarCalif).toHaveText("");
    await expect(btnAgregarCalif).toHaveText("");
    await btnImportarCalif.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Importar alumnos");
    await btnAgregarCalif.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Agregar alumno");
    await expect(
      page.locator(`text=Imp-${tag}, Valentina Editada >> visible=true`).first()
    ).toBeVisible({ timeout: 10000 });
  });
});
