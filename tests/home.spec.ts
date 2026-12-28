import { expect, test } from "@playwright/test"

import { showcaseSets, showcaseTemplates } from "../components/site/home/showcase"

// The home page lets people play with the library before they scroll. These check that it answers,
// that every tile leads somewhere, and that it stays a page of pictures, not of six live sites.
const tiles = "[data-wall-tile]"

test("every tile links to a page that exists, and the columns end on one line", async ({ page, request }) => {
  await page.goto("/")
  const hrefs = await page.locator(tiles).evaluateAll((items) => items.map((item) => [...item.querySelectorAll("a")].at(-1)!.pathname))
  expect(hrefs.length).toBeGreaterThan(10)
  for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200)

  await page.setViewportSize({ width: 1440, height: 900 })
  const ends = await page.locator(`${tiles}:last-child`).evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().bottom)))
  expect(new Set(ends).size, String(ends)).toBe(1)
})

test("the pieces answer: sun, swipe and the code field", async ({ page }) => {
  await page.goto("/")
  const sun = page.getByRole("slider", { name: "Time of day at the resort" })
  await sun.press("End")
  await expect(sun).toHaveAttribute("aria-valuetext", "12:00 AM")
  await expect(page.locator("[data-slot=sun-slider]")).toHaveAttribute("data-night", "")

  await page.getByRole("button", { name: "Keep" }).click()
  await expect(page.getByText("Record a two-minute walkthrough")).toBeVisible()

  await page.locator(tiles).filter({ hasText: "OTP Field" }).locator("input").first().click()
  await page.keyboard.type("123456")
  await expect(page.getByText("Code accepted. You are signed in.")).toBeVisible()
})

test("the template and photo stages switch, and load one picture per theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  const fetched = new Set<string>()
  page.on("request", (request) => fetched.add(new URL(request.url()).pathname))
  await page.goto("/")
  await expect(page.locator("iframe")).toHaveCount(0)

  const tabs = page.getByRole("tab")
  await expect(tabs).toHaveCount(showcaseTemplates.length)
  for (const [index, name] of showcaseTemplates.entries()) {
    await tabs.nth(index).click()
    const picture = page.locator(`main a[href="/templates/${name}"] img:visible`)
    await picture.scrollIntoViewIfNeeded()
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth), name).toBeGreaterThan(0)
  }
  expect([...fetched].filter((path) => path.startsWith("/images/templates/") && path.includes("-dark"))).toEqual([])

  const get = page.getByRole("link", { name: "Get this set" })
  const sets = get.locator("..").getByRole("button")
  await expect(sets).toHaveCount(showcaseSets.length)
  for (const [index, id] of showcaseSets.entries()) {
    await sets.nth(index).click()
    await expect(get).toHaveAttribute("href", `/scenes/${id}`)
  }
  await page.getByRole("radio", { name: "Night" }).click()
  await expect.poll(() => [...fetched].some((path) => path.startsWith(`/images/scenes/${showcaseSets.at(-1)}/`) && path.includes("-night"))).toBe(true)
})

test("a phone gets a shorter wall", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await expect(page.locator(`${tiles}:visible`)).toHaveCount(5)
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
