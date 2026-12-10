import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Vistas minimalistas y CRUD en modal (Colegios, Ciclos, Docentes y Cursos)", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("oculta el alta al iniciar, opera en modal centrado, muestra cards minimalistas y entra al curso al hacer clic", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const tag = `${Date.now()}-${test.info().project.name}`;

    // 1. Colegios: sin formulario visible al iniciar + sidebar desktop + alta/edición en modal
    await page.goto("/colegios");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    if (test.info().project.name === "desktop") {
      const sidebar = page.getByTestId("sidebar");
      await expect(sidebar).toHaveAttribute("data-collapsed", "false");
      await page.getByLabel("Colapsar menú").click();
      await expect(sidebar).toHaveAttribute("data-collapsed", "true");
      await page.getByLabel("Ampliar menú").click();
      await expect(sidebar).toHaveAttribute("data-collapsed", "false");
    }

    // Probar cierre con Escape sin crear
    await page.getByRole("button", { name: "Nuevo colegio" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Crear colegio desde modal
    await page.getByRole("button", { name: "Nuevo colegio" }).first().click();
    await page.getByLabel("Nombre del colegio o institución *").fill(`Col-${tag}`);
    await page.getByRole("button", { name: "Agregar colegio" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText(`Col-${tag}`)).toBeVisible({ timeout: 15000 });

    // Editar colegio desde modal (botón ícono)
    await page.getByLabel(`Editar colegio Col-${tag}`).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel("Nombre del colegio o institución *").fill(`ColEdit-${tag}`);
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText(`ColEdit-${tag}`)).toBeVisible();

    // 2. Ciclos Lectivos: sin formulario al iniciar + alta y edición en modal
    await page.goto("/ciclos");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    let anio =
      2050 + (test.info().project.name === "mobile" ? 1 : 0) + (Date.now() % 30);
    while ((await page.getByTestId(`ciclo-card-${anio}`).count()) > 0) {
      anio += 2;
    }
    await page.getByRole("button", { name: "Nuevo ciclo" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel("Año del ciclo lectivo *").fill(String(anio));
    await page.getByLabel("1.º Cuatrimestre — Inicio *").fill(`${anio}-03-01`);
    await page.getByLabel("1.º Cuatrimestre — Fin *").fill(`${anio}-07-01`);
    await page.getByLabel("2.º Cuatrimestre — Inicio *").fill(`${anio}-08-01`);
    await page.getByLabel("2.º Cuatrimestre — Fin *").fill(`${anio}-12-01`);
    await page.getByRole("button", { name: "Crear ciclo lectivo" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByTestId(`ciclo-card-${anio}`)).toBeVisible();

    await page.getByLabel(`Editar Ciclo Lectivo ${anio}`).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel("1.º Cuatrimestre — Fin *").fill(`${anio}-07-10`);
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByTestId(`ciclo-card-${anio}`)).toContainText(`10/07/${anio}`);

    // 3. Docentes: sin formulario al iniciar + card minimalista + alta, edición y eliminación
    await page.goto("/docentes");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: "Nuevo docente" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator("#docente-legajo")).toHaveCount(0);
    await page.getByLabel("Apellido *").fill(`Doc-${tag}`);
    await page.getByLabel("Nombre *").fill("Elena");
    await page.getByLabel("Correo electrónico").fill("elena@colegio.edu.ar");
    await page.getByRole("button", { name: "Agregar docente" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText(`Doc-${tag}, Elena`)).toBeVisible();
    // La card minimalista no muestra email ni "Cursos a cargo"
    await expect(page.getByText("elena@colegio.edu.ar")).toHaveCount(0);

    await page.getByLabel(`Editar docente Doc-${tag}, Elena`).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator("#docente-legajo")).toHaveCount(0);
    await expect(page.getByLabel("Correo electrónico")).toHaveValue("elena@colegio.edu.ar");
    await page.getByLabel("Nombre *").fill("Elena María");
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText(`Doc-${tag}, Elena María`)).toBeVisible();

    await page.getByLabel(`Eliminar docente Doc-${tag}, Elena María`).click();
    await page.getByLabel(`Confirmar eliminar docente Doc-${tag}, Elena María`).click();
    await expect(page.getByText(`Doc-${tag}, Elena María`)).toHaveCount(0);

    // 4. Cursos: sin formulario al iniciar + alta en modal + card minimalista clickeable + edición + borrado
    await page.goto("/cursos");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel("Colegio / Institución *").selectOption({ label: `ColEdit-${tag}` });
    await page.getByLabel("Ciclo lectivo *").selectOption({ label: `Ciclo ${anio}` });
    await page.getByLabel("Año escolar *").selectOption("2°");
    await page.getByLabel("División *").fill("2da");
    await page.getByLabel("Materia *").fill("Geografía");
    await page.getByRole("button", { name: "Crear curso" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    const card = page.locator("article", { hasText: `ColEdit-${tag}` });
    await expect(card).toContainText("2° 2da — Geografía");
    await expect(card).toContainText(`Ciclo ${anio} · ColEdit-${tag}`);
    // Sin botones separados de Asistencias / Calificaciones / Informe Final en la card
    await expect(card.getByRole("link", { name: "Asistencias" })).toHaveCount(0);
    await expect(card.getByRole("link", { name: "Calificaciones" })).toHaveCount(0);
    await expect(card.getByRole("link", { name: "Informe Final" })).toHaveCount(0);

    // Editar curso desde modal sin disparar navegación
    await card.getByLabel("Editar curso 2° 2da — Geografía").click();
    await expect(page).toHaveURL(/\/cursos$/);
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel("Materia *").fill("Geografía Urbana");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(card).toContainText("2° 2da — Geografía Urbana");

    // Clic en la card del curso entra directo a /cursos/[id]/ausencias con las pestañas
    await card.getByRole("link").click();
    await expect(page).toHaveURL(/\/cursos\/.+\/asistencias$/);
    const navCurso = page.getByRole("navigation", { name: "Secciones del curso" });
    await expect(navCurso.getByRole("link", { name: "Asistencias", exact: true })).toBeVisible();
    await expect(navCurso.getByRole("link", { name: "Calificaciones", exact: true })).toBeVisible();
    await expect(navCurso.getByRole("link", { name: "Informe Final", exact: true })).toBeVisible();

    // Verificar que NO se puede borrar el colegio mientras tiene curso
    await page.goto("/colegios");
    await page.getByLabel(`Eliminar colegio ColEdit-${tag}`).click();
    await page.getByLabel(`Confirmar eliminar colegio ColEdit-${tag}`).click();
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText("curso asociado");

    // Borrar el curso
    await page.goto("/cursos");
    const cardToDel = page.locator("article", { hasText: `ColEdit-${tag}` });
    await cardToDel.getByLabel("Eliminar curso 2° 2da — Geografía Urbana").click();
    await cardToDel.getByLabel("Confirmar eliminar curso 2° 2da — Geografía Urbana").click();
    await expect(page.locator("article", { hasText: `ColEdit-${tag}` })).toHaveCount(0);

    // Ahora sí se pueden borrar el colegio y el ciclo lectivo sin cursos
    await page.goto("/colegios");
    await page.getByLabel(`Eliminar colegio ColEdit-${tag}`).click();
    await page.getByLabel(`Confirmar eliminar colegio ColEdit-${tag}`).click();
    await expect(page.getByText(`ColEdit-${tag}`)).toHaveCount(0);

    await page.goto("/ciclos");
    await page.getByLabel(`Eliminar Ciclo Lectivo ${anio}`).click();
    await page.getByLabel(`Confirmar eliminar Ciclo Lectivo ${anio}`).click();
    await expect(page.getByTestId(`ciclo-card-${anio}`)).toHaveCount(0);
  });
});
