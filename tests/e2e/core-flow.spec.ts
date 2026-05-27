import { expect, test } from "@playwright/test";

test("homepage links to generate and login", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /不用会提示词/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "开始生成" })).toHaveAttribute("href", "/generate");
  await expect(page.getByRole("link", { name: "注册领 5 积分" })).toHaveAttribute("href", "/login");
});

test("login page explains local API key behavior", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByText("Key 只保存在浏览器本地", { exact: false })).toBeVisible();
});

test("upgrade page explains there is no real payment", async ({ page }) => {
  await page.goto("/upgrade");
  await expect(page.getByText("第一版暂不接真实支付", { exact: false })).toBeVisible();
});
