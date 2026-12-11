import { expect, test } from "@playwright/test"

// Page Transition leans on how browsers and React change pages, which no screenshot shows. These
// press links, in the one template that has pages to change between.
test.use({ reducedMotion: "no-preference" })

test("pages change in a preview's frame", async ({ page }) => {
  await page.goto("/templates/studio", { waitUntil: "networkidle" })
  const preview = page.frameLocator("iframe").first()
  // Pressed at once, while the link still answers the pointer.
  await preview.getByRole("link", { name: /^Tidewater/ }).click()
  await expect(preview.getByRole("heading", { level: 1 })).toContainText("Sailing lessons")
})

test("a cover that grows stops where it stays", async ({ page }) => {
  await page.goto("/view/studio", { waitUntil: "networkidle" })
  await page.getByRole("link", { name: /^Tidewater/ }).click()
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Sailing lessons")
  await page.waitForTimeout(800)
  await page.getByRole("link", { name: /^Next project/ }).scrollIntoViewIfNeeded()

  // The top of the moving picture, frame by frame, until it has gone.
  await page.evaluate(() => {
    const tops: number[] = []
    Object.assign(window, { tops })
    const read = () => {
      const moving = document
        .getAnimations()
        .map((animation) => (animation.effect as KeyframeEffect | null)?.pseudoElement)
        .find((name) => name?.startsWith("::view-transition-group(fui-box-"))
      if (moving)
        tops.push(new DOMMatrix(getComputedStyle(document.documentElement, moving).transform).f)
      requestAnimationFrame(read)
    }
    read()
  })
  await page.getByRole("link", { name: /^Next project/ }).click()
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lumio")
  await page.waitForTimeout(1000)

  const tops = await page.evaluate(() => (window as unknown as { tops: number[] }).tops)
  const cover = await page.locator('[data-slot="shared-element"]').first().boundingBox()
  expect(tops.length).toBeGreaterThan(5)
  expect(Math.abs(tops.at(-1)! - cover!.y)).toBeLessThan(2)
})
