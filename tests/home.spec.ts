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

test("the pieces answer: sun, swipe, sticker and the code field", async ({ page }) => {
  await page.goto("/")
  const sun = page.getByRole("slider", { name: "Time of day at the resort" })
  await sun.press("End")
  await expect(sun).toHaveAttribute("aria-valuetext", "12:00 AM")
  await expect(page.locator("[data-slot=sun-slider]")).toHaveAttribute("data-night", "")

  await page.getByRole("button", { name: "Keep" }).click()
  await expect(page.getByText("Record a two-minute walkthrough")).toBeVisible()

  const back = page.getByRole("button", { name: "Stick it back" })
  await expect(back).toBeDisabled()
  await page.getByRole("button", { name: "Peel off the old price" }).press("Enter")
  await expect(back).toBeEnabled()
  await back.click()
  await expect(page.getByRole("button", { name: "Peel off the old price" })).toBeVisible()

  await page.locator(tiles).filter({ hasText: "OTP Field" }).locator("input").first().click()
  await page.keyboard.type("123456")
  await expect(page.getByText("Code accepted. You are signed in.")).toBeVisible()
})

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" })
  test("the tags fall inside their tile, and fall again after the wall is filtered", async ({ page }) => {
    await page.goto("/")
    const pile = page.locator("[data-slot=tag-pile]")
    /** How many tags have their middle in the lower half of the tile. */
    const lying = () =>
      pile.evaluate((list) => {
        const box = list.getBoundingClientRect()
        return [...list.children].filter((tag) => {
          const { left, top, width, height } = tag.getBoundingClientRect()
          const x = left + width / 2
          const y = top + height / 2
          return x > box.left && x < box.right && y > box.top + box.height / 2 && y < box.bottom
        }).length
      })
    const tags = await pile.locator("li").count()
    await pile.scrollIntoViewIfNeeded()
    await expect.poll(lying, { timeout: 15_000 }).toBe(tags)

    await page.getByRole("radio", { name: "Hover" }).click()
    await expect(pile).toHaveCount(0)
    await page.getByRole("radio", { name: "All" }).click()
    await pile.scrollIntoViewIfNeeded()
    await expect.poll(lying, { timeout: 15_000 }).toBe(tags)
  })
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
