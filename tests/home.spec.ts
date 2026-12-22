import { expect, test } from "@playwright/test"

import { showcaseSets, showcaseTemplates } from "../components/site/home/showcase"

// The home page lets people play with the library before they scroll. These check that it answers,
// that every tile leads somewhere, and that it stays a page of pictures, not of six live sites.
const tiles = "[data-slot=filter-grid] > li"

test("the wall filters by gesture, and every tile links to a page that exists", async ({ page, request }) => {
  await page.goto("/")
  const all = await page.locator(tiles).count()
  const hrefs = await page.locator(tiles).evaluateAll((items) => items.map((item) => [...item.querySelectorAll("a")].at(-1)!.pathname))
  for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200)

  let shown = 0
  for (const gesture of ["Drag", "Press", "Hover"]) {
    await page.getByRole("radio", { name: gesture }).click()
    await expect(page.locator(tiles)).not.toHaveCount(all)
    await page.waitForTimeout(300)
    shown += await page.locator(tiles).count()
  }
  expect(shown).toBe(all)
})

test("the pieces answer: compare, swipe, flip and the code field", async ({ page }) => {
  await page.goto("/")
  const slider = page.getByRole("slider", { name: "Day and night" })
  await slider.press("Home")
  await expect(slider).toHaveAttribute("aria-valuenow", "0")

  await page.getByRole("button", { name: "Keep" }).click()
  await expect(page.getByText("Record a two-minute walkthrough")).toBeVisible()

  await page.getByRole("button", { name: "Turn the card over" }).click()
  await expect(page.getByText("There is no Pro plan.")).toBeVisible()

  await page.locator(tiles).filter({ hasText: "OTP Field" }).locator("input").first().click()
  await page.keyboard.type("123456")
  await expect(page.getByText("Code accepted. You are signed in.")).toBeVisible()
})

test("templates and photos load as pictures, one per theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  const fetched = new Set<string>()
  page.on("request", (request) => fetched.add(new URL(request.url()).pathname))
  await page.goto("/")
  await expect(page.locator("iframe")).toHaveCount(0)
  for (const href of [...showcaseTemplates.map((name) => `/templates/${name}`), ...showcaseSets.map((id) => `/scenes/${id}`)]) {
    const picture = page.locator(`main a[href="${href}"] img:visible`)
    await picture.scrollIntoViewIfNeeded()
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth), href).toBeGreaterThan(0)
  }
  expect([...fetched].filter((path) => path.startsWith("/images/templates/") && path.includes("-dark"))).toEqual([])
})

test("a phone gets a shorter wall", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await expect(page.locator(`${tiles}:visible`)).toHaveCount(6)
})

test.describe("with touch", () => {
  test.use({ hasTouch: true, reducedMotion: "no-preference" })
  test("a tap plays an icon", async ({ page }) => {
    await page.goto("/")
    const icon = page.locator("[data-icon-trigger]").first()
    await icon.tap()
    await expect(icon.locator("svg[data-animating]")).toHaveCount(1)
    await expect(icon.locator("svg[data-animating]")).toHaveCount(0)
  })
})
