import { expect, type Page } from "@playwright/test";
import fs from "fs";
import path from "path";

function loadEnvCredentials() {
  let username = process.env.ADMIN_USERNAME;
  let password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    const envPath = path.resolve(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      for (const line of content.split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
        if (!m) continue;
        if (m[1] === "ADMIN_USERNAME" && !username) username = m[2];
        if (m[1] === "ADMIN_PASSWORD" && !password) password = m[2];
      }
    }
  }

  return {
    username: username || "admin",
    password: password || "",
  };
}

export async function loginAsAdmin(page: Page) {
  const { username, password } = loadEnvCredentials();
  const res = await page.request.post("/api/auth/login", {
    data: { username, password },
  });
  expect(res.ok()).toBeTruthy();
}

export async function loginAsAdminViaUI(page: Page) {
  const { username, password } = loadEnvCredentials();
  await page.goto("/login");
  await page.getByLabel("Usuario").fill(username);
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/$/, { timeout: 15000 });
}
