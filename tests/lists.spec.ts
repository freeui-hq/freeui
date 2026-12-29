import { expect, test } from "@playwright/test"

import { getEntries } from "../registry/catalog"
import { photoSets } from "../registry/photos"

test("the Templates page shows a picture of every template, and no live ones", async ({ page }) => {
  await page.goto("/templates")
  await expect(page.locator("iframe")).toHaveCount(0)
  for (const { name } of getEntries("template")) {
    const picture = page.locator(`main a[href="/templates/${name}"] img:visible`)
    await picture.scrollIntoViewIfNeeded()
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth), name).toBeGreaterThan(0)
  }
})

test("a set shows its other photos as the mouse crosses it, and only then loads them", async ({ page }) => {
  await page.goto("/scenes")
  const cards = page.locator("#sets li > a")
  await expect(cards).toHaveCount(photoSets.length)
  const card = cards.first()
  await expect(card.locator("img")).toHaveCount(1)
  const cover = await card.locator("img").getAttribute("src")

  const box = (await card.locator("img").boundingBox())!
  await page.mouse.move(box.x + box.width - 5, box.y + 50)
  await expect(card.locator("img:visible")).toHaveCount(1)
  await expect(card.locator("img:visible")).not.toHaveAttribute("src", cover!)
  await page.mouse.move(0, 0)
  await expect(card.locator("img:visible")).toHaveAttribute("src", cover!)
})

test("the sidebar and the lists run from A to Z", async ({ page }) => {
  const sorted = (names: string[]) => names.toSorted((a, b) => a.localeCompare(b, "en"))
  await page.setViewportSize({ width: 1280, height: 800 })

  await page.goto("/blocks")
  const sidebar = page.getByRole("navigation", { name: "Documentation" })
  for (const [title, kind] of [["Templates", "template"], ["Components", "component"], ["Motion", "motion"], ["Blocks", "block"]] as const) {
    const links = sidebar.locator("div", { has: page.getByText(title, { exact: true }) }).getByRole("link")
    // The first node is the name; a starter app has a badge after it.
    const names = await links.evaluateAll((all) => all.map((link) => link.firstChild!.textContent!))
    expect(names.length, title).toBeGreaterThanOrEqual(getEntries(kind).length)
    expect(names, title).toEqual(sorted(names))
  }

  const titles = (selector: string) => page.locator(selector).allTextContents()
  const blocks = await titles("main a[href^='/blocks/'] span.font-medium")
  expect(blocks).toHaveLength(getEntries("block").length)
  expect(blocks).toEqual(sorted(blocks))

  await page.goto("/templates")
  const templates = await titles("main a[href^='/templates/'] span.font-medium")
  expect(templates).toHaveLength(getEntries("template").length)
  expect(templates).toEqual(sorted(templates))

  // These two pages keep their categories, and each category is sorted.
  for (const path of ["components", "motion"]) {
    await page.goto(`/${path}`)
    const groups = page.locator("main section[aria-labelledby^='cat-']")
    expect(await groups.count(), path).toBeGreaterThan(1)
    for (const group of await groups.all()) {
      const names = await group.locator(`a[href^='/${path}/'] > span.font-medium`).allTextContents()
      expect(names.length, path).toBeGreaterThan(0)
      expect(names, path).toEqual(sorted(names))
    }
  }
})
