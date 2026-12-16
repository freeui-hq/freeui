import { expect, test, type Page } from "@playwright/test"

// A photo with a night version and a phone crop downloads only the one the screen shows: day on a
// light desktop, the tall crop on a light phone, night in dark mode. The screenshots cannot tell
// which file was fetched, and a page that fetches all three is three times as heavy.
const scenes = "/images/scenes/pine-cabins/"

async function photosFetched(page: Page) {
  const fetched = new Set<string>()
  page.on("request", (request) => {
    const { pathname } = new URL(request.url())
    if (pathname.startsWith(scenes)) fetched.add(pathname.slice(scenes.length))
  })
  await page.goto("/view/hero-photo", { waitUntil: "networkidle" })
  return [...fetched].sort()
}

test("a light desktop fetches the day photo only", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.setViewportSize({ width: 1280, height: 800 })
  expect(await photosFetched(page)).toEqual(["cabin-by-the-lake.webp"])
})

test("a light phone fetches the tall crop only", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await photosFetched(page)).toEqual(["cabin-in-the-pines.webp"])
})

test("dark mode fetches the night photo only", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.setViewportSize({ width: 1280, height: 800 })
  expect(await photosFetched(page)).toEqual(["cabin-by-the-lake-night.webp"])
  await expect(page.locator("html")).toHaveClass(/dark/)
})
