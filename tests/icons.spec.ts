import { expect, type Page, test } from "@playwright/test"

import { icons } from "../registry/icons"

// Icons play on hover with full motion, and each must come back to exactly its resting shape.
// With reduced motion they never move. Runs in the light project only.

/** Where every shape of a tile's icon is drawn, and how visible it is. */
const shapes = (page: Page, name: string) =>
  page.locator(`li#${name} svg`).evaluate((svg) =>
    Array.from(svg.querySelectorAll("path, rect, circle, line, polyline, polygon, ellipse")).map((shape) => {
      const box = shape.getBoundingClientRect()
      const style = getComputedStyle(shape)
      let opacity = Number(style.opacity)
      for (let node = shape.parentElement; node && node !== svg.parentElement; node = node.parentElement) {
        opacity *= Number(getComputedStyle(node).opacity)
      }
      const round = (value: number) => Math.round(value * 4) / 4
      return [round(box.x), round(box.y), round(box.width), round(box.height), round(opacity)].join(" ")
    })
  )

test.describe("icons with full motion", () => {
  test.use({ reducedMotion: "no-preference" })

  test("the page hydrates without errors", async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
    await page.goto("/icons", { waitUntil: "networkidle" })
    await expect(page.locator("li[id] button")).toHaveCount(icons.length)
    expect(errors).toEqual([])
    // Loops start once the page has hydrated.
    for (const icon of icons.filter((icon) => icon.loop)) {
      await expect(page.locator(`li#${icon.name} svg`), `${icon.name} loops`).toHaveAttribute("data-animating", "true")
    }
  })

  test("every icon plays on hover and comes back to rest", async ({ page }) => {
    test.setTimeout(icons.length * 4000)
    await page.goto("/icons", { waitUntil: "networkidle" })
    for (const icon of icons.filter((icon) => !icon.loop)) {
      const tile = page.locator(`li#${icon.name} button`)
      await tile.scrollIntoViewIfNeeded()
      const rest = await shapes(page, icon.name)
      await tile.hover()
      await expect(page.locator(`li#${icon.name} svg`), `${icon.name} plays`).toHaveAttribute("data-animating", "true")
      await page.waitForTimeout(1100)
      await page.mouse.move(0, 0)
      await expect.poll(() => shapes(page, icon.name), { message: `${icon.name} comes back to rest`, timeout: 2000 }).toEqual(rest)
    }
  })
})

test("with reduced motion, icons keep still", async ({ page }) => {
  await page.goto("/icons", { waitUntil: "networkidle" })
  // Nothing says it plays: not the HTML, which cannot know the setting, and not a loop once hydrated.
  expect(await (await page.request.get("/icons")).text()).not.toContain("data-animating")
  await expect(page.locator("svg[data-animating]")).toHaveCount(0)
  for (const icon of icons) {
    const tile = page.locator(`li#${icon.name} button`)
    await tile.scrollIntoViewIfNeeded()
    const rest = await shapes(page, icon.name)
    await tile.hover()
    await page.waitForTimeout(50)
    expect(await shapes(page, icon.name), `${icon.name} keeps still`).toEqual(rest)
  }
})
