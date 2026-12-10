import AxeBuilder from "@axe-core/playwright"

import { APP_NAME } from "@/lib/config"

import { expect, overflow, PAGES, test } from "./helpers"

for (const { path, title, heading } of PAGES) {
  test(`${path} is titled, fits the window and can be read by everyone`, async ({ page }) => {
    await page.goto(path)
    await expect(page).toHaveTitle(`${title} · ${APP_NAME}`)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading)
    expect(await overflow(page)).toBeLessThanOrEqual(0)

    for (const theme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" })
      // Colours fade from one theme to the other, and contrast is judged once they have.
      await page.waitForTimeout(400)
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()
      expect(
        violations.map(({ id, nodes }) => `${theme}: ${id} at ${nodes.map((node) => node.target.join(" ")).join(", ")}`)
      ).toEqual([])
    }
  })
}

test("an address no page matches says so", async ({ page }) => {
  const response = await page.goto("/nowhere")
  expect(response?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page is not on the chart")
})

test("an account that does not exist says so, inside the app", async ({ page }) => {
  // Next.js starts sending the page before it knows, so the status is 200, with noindex in it.
  await page.goto("/accounts/nothing")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here by that name")
  await expect(page.getByRole("banner")).toBeVisible()
})
