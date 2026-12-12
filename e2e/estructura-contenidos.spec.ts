import { expect, test } from "@playwright/test";

test.describe("Estructura de contenidos del curso en Calificaciones", () => {
  test("permite consultar el árbol por Unidad, NAP y Tipo de actividad con filtros, colapso y elementos en cero", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const tag = `${Date.now().toString().slice(-6)}_${test.info().project.name}`;

    // 1. Crear cuenta aislada
    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Docente",
        apellido: `Arbol ${tag}`,
        login: `arbol_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio Arbol ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    // 2. Crear curso y navegar a Calificaciones
    await page.goto("/cursos");
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await page.getByLabel("Año escolar *").selectOption("3°");
    await page.getByLabel("División *").fill("B");
    await page.getByLabel("Materia *").fill("Biología");
    await page.getByRole("button", { name: "Crear curso" }).click();

    const card = page.locator("article", { hasText: "3° B — Biología" }).first();
    await expect(card).toBeVisible();
    await card.locator("a").first().click();
    await expect(page).toHaveURL(/\/cursos\/([^/]+)\/asistencias$/, {
      timeout: 15000,
    });
    const cursoId = page.url().match(/\/cursos\/([^/]+)\/asistencias$/)![1];

    // Agregar 1 alumno para que se renderice la grilla de Calificaciones
    const impRes = await page.request.post(
      `/api/cursos/${cursoId}/alumnos/importar`,
      {
        data: {
          alumnos: [
            {
              apellido: "García",
              nombre: "Lucía",
              documento: `49${Date.now().toString().slice(-6)}`,
            },
          ],
        },
      }
    );
    expect(impRes.ok()).toBeTruthy();

    await page.goto(`/cursos/${cursoId}/calificaciones`);

    // 3. Crear 2 NAP (NAP 1 tendrá contenidos; NAP 2 quedará en 0) y 2 contenidos (1 en C1, 1 en C2)
    await page.getByRole("button", { name: "Agregar contenido" }).click();

    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill("NAP 1");
    await page.getByLabel("Descripción del nuevo NAP").fill("Célula y tejidos");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText("NAP 1");

    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill("NAP 2");
    await page.getByLabel("Descripción del nuevo NAP").fill("Ecosistemas");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText("NAP 2");

    // Contenido 1 en C1 (Unidad I, NAP 1)
    const year = new Date().getFullYear();
    await page.getByLabel("Nombre del contenido *").fill("TP Célula");
    await page.getByLabel("Fecha en que se vio *").fill(`${year}-04-15`);
    await page.getByLabel("NAP *").selectOption({ label: "NAP 1 — Célula y tejidos" });
    await page.getByRole("button", { name: "Guardar contenido en la grilla" }).click();
    await expect(page.getByRole("button", { name: "Agregar contenido" })).toBeVisible();

    // Contenido 2 en C2 (Unidad II, NAP 1) — usar fecha en septiembre (2° C del ciclo por defecto)
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByLabel("Nombre del contenido *").fill("Evaluación Tejidos");
    await page.getByLabel("Fecha en que se vio *").fill(`${year}-09-15`);
    await page.getByLabel("Unidad (romanos) *").selectOption({ index: 1 });
    await page.getByLabel("NAP *").selectOption({ label: "NAP 1 — Célula y tejidos" });
    await page.getByLabel("Tipo de actividad *").selectOption({ label: "Evaluación" });
    await page.getByRole("button", { name: "Guardar contenido en la grilla" }).click();
    await expect(page.getByRole("button", { name: "Agregar contenido" })).toBeVisible();

    // 4. Abrir modal "Ver estructura" verificando botón de solo icono y tooltip
    const btnEstructura = page.getByTestId("btn-ver-estructura");
    await expect(btnEstructura).toHaveText("");
    await btnEstructura.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Ver estructura");
    await btnEstructura.click();
    const dialog = page.getByRole("dialog", { name: "Estructura de contenidos" });
    await expect(dialog).toBeVisible();

    // Verificar solo consulta (sin botones Editar/Eliminar dentro del modal)
    await expect(dialog.getByRole("button", { name: /Editar/i })).toHaveCount(0);
    await expect(dialog.getByRole("button", { name: /Eliminar/i })).toHaveCount(0);

    // Verificar resumen anual y vista por defecto "Por Unidad"
    const resumen = dialog.getByTestId("estructura-resumen");
    await expect(resumen).toContainText("2 contenidos");
    await expect(resumen).toContainText("2/4 unidades con contenido");
    await expect(resumen).toContainText("1/2 NAP cubiertos");

    // Verificar ambos contenidos visibles y unidades con 0 contenidos visibles
    await expect(dialog.getByText("TP Célula")).toBeVisible();
    await expect(dialog.getByText("Evaluación Tejidos")).toBeVisible();
    await expect(dialog.getByText("Unidad III")).toBeVisible();
    await expect(dialog.getByText("0 contenidos").first()).toBeVisible();

    // 5. Cambiar a "Por NAP" y verificar que NAP 2 aparece con 0 contenidos
    await dialog.getByRole("tab", { name: "Por NAP" }).click();
    await expect(dialog.getByText("NAP 1")).toBeVisible();
    await expect(dialog.getByText("NAP 2")).toBeVisible();
    await expect(dialog.getByText("0 contenidos").first()).toBeVisible();

    // 6. Cambiar a "Por Tipo de actividad"
    await dialog.getByRole("tab", { name: "Por Tipo de actividad" }).click();
    await expect(dialog.getByText("Evaluación", { exact: true })).toBeVisible();
    await expect(dialog.getByText("Evaluación Tejidos")).toBeVisible();

    // 7. Filtrar por 1.º C y verificar que solo queda TP Célula
    await dialog.getByRole("button", { name: "1.º C" }).click();
    await expect(resumen).toContainText("1 contenido");
    await expect(dialog.getByText("TP Célula")).toBeVisible();
    await expect(dialog.getByText("Evaluación Tejidos")).toBeHidden();

    // Volver a Todo el año
    await dialog.getByRole("button", { name: "Todo el año" }).click();
    await expect(resumen).toContainText("2 contenidos");

    // 8. Colapsar todo y expandir todo
    await dialog.getByRole("button", { name: "Colapsar todo" }).click();
    await expect(dialog.getByText("TP Célula")).toBeHidden();
    await dialog.getByRole("button", { name: "Expandir todo" }).click();
    await expect(dialog.getByText("TP Célula")).toBeVisible();

    // 9. Cerrar modal
    await dialog.getByRole("button", { name: "Cerrar", exact: true }).click();
    await expect(dialog).toBeHidden();
  });
});
