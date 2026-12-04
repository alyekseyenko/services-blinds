import { test, expect } from "@playwright/test";

test.describe("Offline shell", () => {
  test("login falha de forma visível sem rede", async ({ page, context }) => {
    await page.goto("/");
    await context.setOffline(true);
    await page.fill('input[type="email"]', "tecnico.offline@example.com");
    await page.fill('input[type="password"]', "password-qualquer");
    await page.click('button[type="submit"]');
    const loginError = page.getByTestId("login-error");
    await expect(loginError).toBeVisible({ timeout: 30000 });
    await expect(loginError).toContainText(/Acesso Recusado|Credenciais|servidor|rede/i);
  });

  test("navigator reporta offline após setOffline", async ({ page, context }) => {
    await page.goto("/");
    await context.setOffline(true);
    await expect
      .poll(async () => page.evaluate(() => navigator.onLine))
      .toBe(false);
  });
});