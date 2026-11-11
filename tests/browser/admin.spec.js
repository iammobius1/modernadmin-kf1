// SPDX-License-Identifier: GPL-3.0-only
const { test, expect } = require("@playwright/test");
test.beforeEach(async ({ request }) => { await request.post("/__reset"); });

test("loads without mutations and renders hostile names as text", async ({ page, request }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/ServerAdmin/");
  await expect(page.locator("#connection")).toHaveText("Connected");
  await expect(page.locator("#current-map")).toHaveText("KF-WestLondon");
  await expect(page.locator("#player-count")).toHaveText("2");
  await expect(page.locator("#players")).toContainText("<img src=x onerror=alert(1)>");
  await expect(page.locator("#players img")).toHaveCount(0);
  expect((await (await request.get("/__state")).json()).writes).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: "artifacts/desktop.png", fullPage: true });
});

test("appearance and map are applied in sequence with exactly one session load", async ({ page, request }) => {
  await page.goto("/ServerAdmin/");
  await page.getByRole('link',{name:'Game & map',exact:true}).click();
  await page.locator("#read-theme").click();
  await expect(page.locator("#active-theme")).toHaveText("Regular");
  await page.locator("#theme-select").selectOption("ET_TwistedChristmas");
  await page.locator("#include-theme").check();
  let state = await (await request.get("/__state")).json();
  expect(state.map).toBe("KF-WestLondon");
  expect(state.writes).toHaveLength(0);
  await page.locator("#map-select").selectOption("KF-BioticsLab");
  await page.locator("#change-map").click();
  await expect(page.locator("#confirmation")).toBeVisible();
  await page.getByRole("button", { name: "Keep playing" }).click();
  expect((await (await request.get("/__state")).json()).writes).toHaveLength(0);
  await page.locator("#change-map").click();
  await page.locator("#confirm-map").click();
  await expect(page.locator("#notice")).toContainText("Session-load request sent");
  await page.locator("#refresh").click();
  await expect(page.locator("#current-map")).toHaveText("KF-BioticsLab");
  await page.locator("#read-theme").click();
  await expect(page.locator("#active-theme")).toHaveText("Christmas");
  state = await (await request.get("/__state")).json();
  expect(state.writes).toHaveLength(2);
});

test("denied console access cannot report successful save", async ({ page, request }) => {
  await request.post("/__reset", { form: { denied: "1" } });
  await page.goto("/ServerAdmin/");
  await page.getByRole('link',{name:'Game & map',exact:true}).click();
  await page.locator('#include-theme').check();
  await page.locator('#change-map').click();await page.locator('#confirm-map').click();
  await expect(page.locator("#notice")).toContainText("not accepted");
  await expect(page.locator("#next-theme")).toHaveText("Unconfirmed");
  expect((await (await request.get("/__state")).json()).writes).toHaveLength(0);
});

test("unknown handler response disables changes", async ({ page, request }) => {
  await request.post("/__reset", { form: { unsupported: "1" } });
  await page.goto("/ServerAdmin/rootframe");
  await expect(page.locator("#notice")).toContainText("not found");
  await expect(page.locator("#change-map")).toBeDisabled();
  await expect(page.locator("#include-theme")).toBeDisabled();
});

test("mobile layout fits and no matching map cannot be submitted", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ServerAdmin/");
  await expect(page.locator("#connection")).toHaveText("Connected");
  await page.getByRole('link',{name:'Game & map',exact:true}).click();
  await page.locator("#map-search").fill("does-not-exist");
  await expect(page.locator("#change-map")).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "artifacts/mobile.png", fullPage: true });
});
