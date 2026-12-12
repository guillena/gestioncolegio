import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Sección Alumnos: archivado, recuperación y eliminación definitiva", () => {
  test("accede desde Inicio a Alumnos, muestra explicación, archiva ocultando de vistas/informes, recupera con historial y elimina archivados individual y masivamente", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const isMobile = test.info().project.name === "mobile";
    const tag = `${Date.now().toString().slice(-6)}_${test.info().project.name}`;

    // 1. Ingresar como admin e ir desde Inicio (/) -> Cursos -> Alumnos del curso semilla
    await loginAsAdmin(page);
    await page.goto("/cursos");

    const cursoRow = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoRow.getByRole("link").click();
    await expect(page).toHaveURL(/\/cursos\/([^/]+)\/asistencias$/, { timeout: 15000 });

    const navCurso = page.getByRole("navigation", { name: "Secciones del curso" });
    await expect(navCurso.getByRole("link", { name: "Alumnos", exact: true })).toBeVisible();
    await navCurso.getByRole("link", { name: "Alumnos", exact: true }).click();

    await expect(page).toHaveURL(/\/cursos\/([^/]+)\/alumnos$/, { timeout: 15000 });
    const match = page.url().match(/\/cursos\/([^/]+)\/alumnos$/);
    const adminCursoId = match![1];

    // Verificar explicación breve de alumno archivado y botones de solo icono con tooltip en Alumnos
    await expect(page.getByTestId("archivados-explicacion")).toContainText(
      "Se oculta de Asistencias, Calificaciones e Informe Final sin borrar su historial"
    );
    const btnToggleArchivados = page.getByTestId("btn-toggle-archivados");
    const btnImportarAlumnos = page.getByTestId("btn-importar-alumnos");
    const btnAgregarAlumnos = page.getByTestId("btn-agregar-alumno");
    await expect(btnToggleArchivados).toHaveText("");
    await expect(btnImportarAlumnos).toHaveText("");
    await expect(btnAgregarAlumnos).toHaveText("");
    await btnToggleArchivados.hover();
    await expect(page.getByRole("tooltip")).toContainText("Mostrar archivados (");
    await btnImportarAlumnos.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Importar alumnos");
    await btnAgregarAlumnos.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Agregar alumno");

    // 2. Dar de alta 3 alumnos de prueba desde la sección Alumnos
    const ap1 = `ZetaUno_${tag}`;
    const ap2 = `ZetaDos_${tag}`;
    const ap3 = `ZetaTres_${tag}`;

    for (const [ap, nom] of [
      [ap1, "Ana"],
      [ap2, "Bruno"],
      [ap3, "Carla"],
    ]) {
      await page.getByRole("button", { name: "Agregar alumno" }).click();
      await page.getByLabel("Apellido *").fill(ap);
      await page.getByLabel("Nombre *").fill(nom);
      await page.getByRole("button", { name: "Guardar alumno" }).click();
      await expect(page.getByTestId("lista-alumnos-activos")).toContainText(
        `${ap}, ${nom}`
      );
    }

    // Verificar que un alumno activo NO tiene botón de eliminar directo
    const filaActiva1 = page
      .getByTestId("alumno-activo-row")
      .filter({ hasText: `${ap1}, Ana` });
    await expect(filaActiva1).toBeVisible();
    await expect(filaActiva1.getByRole("button", { name: /Archivar/ })).toBeVisible();
    await expect(filaActiva1.getByRole("button", { name: /Eliminar/ })).toHaveCount(0);

    // 3. Registrar una ausencia a ZetaUno en Asistencias para comprobar preservación de historial
    await navCurso.getByRole("link", { name: "Asistencias", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/cursos/${adminCursoId}/asistencias$`));

    const labelPrefix = isMobile
      ? `Asistencia mobile ${ap1} Ana `
      : `Asistencia ${ap1} Ana `;
    const primeraCelda = page
      .locator(`button[aria-label^="${labelPrefix}"]`)
      .first();
    await expect(primeraCelda).toBeVisible();
    await primeraCelda.click();
    await expect(primeraCelda).toContainText("A");

    // 4. Volver a Alumnos y archivar a ZetaUno
    await page
      .getByRole("navigation", { name: "Secciones del curso" })
      .getByRole("link", { name: "Alumnos", exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`/cursos/${adminCursoId}/alumnos$`));

    await page.getByRole("button", { name: `Archivar alumno ${ap1}, Ana` }).click();
    await expect(
      page.getByTestId("lista-alumnos-activos").getByText(`${ap1}, Ana`)
    ).toHaveCount(0);

    // 5. Verificar que ZetaUno NO figura en Asistencias, Calificaciones ni Informe Final
    await page.goto(`/cursos/${adminCursoId}/asistencias`);
    await expect(
      page.getByText("Gómez, María").and(page.locator(":visible")).first()
    ).toBeVisible();
    await expect(page.getByText(ap1)).toHaveCount(0);

    await page.goto(`/cursos/${adminCursoId}/calificaciones`);
    await expect(
      page.getByText("Gómez, María").and(page.locator(":visible")).first()
    ).toBeVisible();
    await expect(page.getByText(ap1)).toHaveCount(0);

    await page.goto(`/cursos/${adminCursoId}/informe-final`);
    await expect(
      page.getByText(/GÓMEZ/i).and(page.locator(":visible")).first()
    ).toBeVisible();
    await expect(page.getByText(new RegExp(ap1, "i"))).toHaveCount(0);

    // 6. Volver a Alumnos, pulsar "Mostrar archivados", verificar que aparece ARRIBA y recuperar a ZetaUno
    await page.goto(`/cursos/${adminCursoId}/alumnos`);
    await page.getByTestId("btn-toggle-archivados").click();
    const panelArch = page.getByTestId("panel-alumnos-archivados");
    const listaActivos = page.getByTestId("lista-alumnos-activos");
    await expect(panelArch).toBeVisible();
    await expect(listaActivos).toBeVisible();
    await expect(panelArch).toContainText(`${ap1}, Ana`);

    const archBox = await panelArch.boundingBox();
    const activosBox = await listaActivos.boundingBox();
    expect(archBox).not.toBeNull();
    expect(activosBox).not.toBeNull();
    expect(archBox!.y).toBeLessThan(activosBox!.y);

    // Ocultar archivados y volver a mostrarlos para verificar el toggle superior
    await page.getByTestId("btn-toggle-archivados").click();
    await expect(panelArch).toHaveCount(0);
    await page.getByTestId("btn-toggle-archivados").click();
    await expect(panelArch).toBeVisible();

    await page.getByRole("button", { name: `Recuperar alumno ${ap1}, Ana` }).click();
    await expect(page.getByTestId("lista-alumnos-activos")).toContainText(
      `${ap1}, Ana`
    );

    // Verificar que al recuperarla conserva la ausencia "A" en Asistencias
    await page.goto(`/cursos/${adminCursoId}/asistencias`);
    const celdaRecuperada = page
      .locator(`button[aria-label^="${labelPrefix}"]`)
      .first();
    await expect(celdaRecuperada).toBeVisible();
    await expect(celdaRecuperada).toContainText("A");

    // 7. Eliminación definitiva individual de ZetaUno (previo archivado)
    await page.goto(`/cursos/${adminCursoId}/alumnos`);
    await page.getByRole("button", { name: `Archivar alumno ${ap1}, Ana` }).click();
    await expect(
      page.getByTestId("lista-alumnos-activos").getByText(`${ap1}, Ana`)
    ).toHaveCount(0);

    await page.getByTestId("btn-toggle-archivados").click();
    await page
      .getByRole("button", { name: `Eliminar alumno archivado ${ap1}, Ana` })
      .click();
    await page.getByTestId("btn-confirmar-eliminar-individual").click();

    await expect(page.getByText(`${ap1}, Ana`)).toHaveCount(0);

    // 8. Eliminación definitiva masiva ("Eliminar archivados") sobre ZetaDos y ZetaTres
    await page.getByRole("button", { name: `Archivar alumno ${ap2}, Bruno` }).click();
    await expect(
      page.getByTestId("lista-alumnos-activos").getByText(`${ap2}, Bruno`)
    ).toHaveCount(0);

    await page.getByRole("button", { name: `Archivar alumno ${ap3}, Carla` }).click();
    await expect(
      page.getByTestId("lista-alumnos-activos").getByText(`${ap3}, Carla`)
    ).toHaveCount(0);

    await expect(page.getByTestId("panel-alumnos-archivados")).toContainText(
      `${ap2}, Bruno`
    );
    await expect(page.getByTestId("panel-alumnos-archivados")).toContainText(
      `${ap3}, Carla`
    );

    await page.getByTestId("btn-eliminar-archivados").click();
    await page.getByTestId("btn-confirmar-eliminar-masivo").click();

    await expect(page.getByText(`${ap2}, Bruno`)).toHaveCount(0);
    await expect(page.getByText(`${ap3}, Carla`)).toHaveCount(0);
    // Los alumnos activos siguen intactos
    await expect(page.getByTestId("lista-alumnos-activos")).toContainText(
      "Gómez, María"
    );

    // 9. Aislamiento multi-tenant: otra cuenta no puede ver /cursos/[id]/alumnos de admin
    await page.request.post("/api/auth/logout");
    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Otro",
        apellido: `Docente ${tag}`,
        login: `otro_arch_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio Aislado ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    const ajenoRes = await page.goto(`/cursos/${adminCursoId}/alumnos`);
    if (ajenoRes?.status() !== 404) {
      await expect(page.getByRole("heading", { name: "404" })).toBeVisible({
        timeout: 15000,
      });
    }
    await expect(page.getByTestId("lista-alumnos-activos")).toHaveCount(0);
    await expect(page.getByText("Gómez, María")).toHaveCount(0);
  });
});
