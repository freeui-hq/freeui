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
