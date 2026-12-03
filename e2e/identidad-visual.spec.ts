import { expect, test } from "@playwright/test";
import { loginAsAdminViaUI } from "./helpers/auth";

test.describe("Identidad visual de Sin Planilla", () => {
  test("muestra isotipo SVG, nombre, subtítulo, favicon y paleta en /login, /registro y menú", async ({
    page,
    request,
  }) => {
    // 1. /login: logo, textos, favicon, título, colores y tipografía Inter
    await page.goto("/login");
    await expect(page).toHaveTitle(/Sin Planilla/);

    const iconHref = await page
      .locator('link[rel="icon"]')
      .first()
      .getAttribute("href");
    expect(iconHref).toBeTruthy();
    const iconRes = await request.get(iconHref!);
    expect(iconRes.status()).toBe(200);
    const iconBody = await iconRes.text();
    expect(iconBody).toContain("#0A58A8");
    expect(iconBody).toContain("#7CCB2B");
    expect(iconBody).toContain("#E53935");

    const loginLogo = page.getByTestId("brand-logo").first();
    await expect(loginLogo).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sin Planilla" })).toBeVisible();
    await expect(page.getByText("Menos planilla. Más tiempo.")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Volver a sinplanilla.com" })
    ).toBeVisible();

    const bodyStyles = await page.evaluate(() => {
      const style = window.getComputedStyle(document.body);
      return {
        bg: style.backgroundColor,
        fontFamily: style.fontFamily,
      };
    });
    expect(bodyStyles.bg).toBe("rgb(233, 238, 244)");
    expect(bodyStyles.fontFamily.toLowerCase()).toContain("inter");

    const submitBg = await page
      .getByRole("button", { name: "Iniciar sesión" })
      .evaluate((el) => window.getComputedStyle(el).backgroundColor);
    expect(submitBg).toBe("rgb(10, 88, 168)");

    // 2. /registro: logo, textos y enlace a sinplanilla.com
    await page.goto("/registro");
    await expect(page.getByTestId("brand-logo").first()).toBeVisible();
    await expect(page.getByText("Sin Planilla", { exact: true })).toBeVisible();
    await expect(page.getByText("Menos planilla. Más tiempo.")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Volver a sinplanilla.com" })
    ).toBeVisible();

    // 3. Autenticado en /cursos: cabecera del menú en desktop y mobile
    await loginAsAdminViaUI(page);
    await page.goto("/cursos");
    await expect(page).toHaveURL(/\/cursos$/);

    const isMobile = test.info().project.name === "mobile";
    if (isMobile) {
      const header = page.locator("header").first();
      await expect(header.getByTestId("brand-logo")).toBeVisible();
      await expect(header.getByText("Sin Planilla")).toBeVisible();
      await page.getByLabel("Abrir menú").click();
      const sidebar = page.getByTestId("sidebar");
      await expect(sidebar.getByTestId("brand-logo")).toBeVisible();
      await expect(sidebar.getByText("Menos planilla. Más tiempo.")).toBeVisible();
    } else {
      const sidebar = page.getByTestId("sidebar");
      await expect(sidebar.getByTestId("brand-logo")).toBeVisible();
      await expect(sidebar.getByText("Sin Planilla")).toBeVisible();
      await expect(sidebar.getByText("Menos planilla. Más tiempo.")).toBeVisible();

      // Colapsar sidebar: mantiene el isotipo visible y oculta el subtítulo
      await page.getByLabel("Colapsar menú").click();
      await expect(sidebar).toHaveAttribute("data-collapsed", "true");
      await expect(sidebar.getByTestId("brand-logo")).toBeVisible();
      await expect(sidebar.getByText("Menos planilla. Más tiempo.")).toBeHidden();

      // Restaurar sidebar
      await page.getByLabel("Ampliar menú").click();
      await expect(sidebar).toHaveAttribute("data-collapsed", "false");
      await expect(sidebar.getByText("Menos planilla. Más tiempo.")).toBeVisible();
    }
  });
});
