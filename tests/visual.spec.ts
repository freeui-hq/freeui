import { readFileSync } from "node:fs"
import path from "node:path"

import { expect, test } from "@playwright/test"

// One screenshot per preview page, for every item in the built registry. Components are small
// and centred, so a small viewport is enough; blocks and templates are checked at desktop width,
// first screen only, so the committed baselines stay small.
type Item = { name: string; type: string; meta?: { kind?: string } }

const index = JSON.parse(readFileSync(path.resolve("out/r/registry.json"), "utf8")) as { items: Item[] }
const items = index.items.filter(
  (item) => (item.type === "registry:ui" || item.type === "registry:block") && item.meta?.kind !== "icon"
)

for (const item of items) {
  const viewport = item.type === "registry:ui" ? { width: 900, height: 560 } : { width: 1280, height: 800 }

  test(item.name, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto(`/view/${item.name}`, { waitUntil: "networkidle" })
    await page.evaluate(() => document.fonts.ready)
    // Photos on screen must be in, or the shot catches them half drawn. Lazy ones further down never load.
    await page.waitForFunction(() =>
      Array.from(document.images).every((image) => {
        const box = image.getBoundingClientRect()
        return image.complete || box.bottom <= 0 || box.top >= window.innerHeight
      }),
    )
    // Count-up numbers start after a short delay even with reduced motion.
    await page.waitForTimeout(1500)
    await expect(page).toHaveScreenshot(`${item.name}.png`)
  })
}

// Every icon at rest on one sheet, so a changed shape shows up.
test("icons", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/view/icons", { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  await expect(page).toHaveScreenshot("icons.png", { fullPage: true })
})
