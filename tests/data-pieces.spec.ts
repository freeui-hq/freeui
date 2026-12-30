import { expect, test } from "@playwright/test"

// The dot chart, a data table's row details and a usage meter's ticks: what people do with them.

test("the dot chart reads out by pointer and by keyboard, and moves to a new range", async ({ page }) => {
  await page.goto("/view/dot-chart")
  const chart = page.getByRole("group", { name: "Total cash in a year" })
  const solid = chart.locator("svg:visible [data-column][data-active]")
  await expect(chart.locator("svg:visible")).toHaveCount(1)

  await chart.focus()
  await page.keyboard.press("End")
  await expect(page.getByText("Dec 28, 2026: $384,717")).toBeAttached()
  // Every press moves the solid column, however many readings share the plot.
  const place = () => solid.first().getAttribute("x1")
  let last = await place()
  for (let press = 0; press < 5; press++) {
    await page.keyboard.press("ArrowLeft")
    const now = await place()
    expect(parseFloat(now!)).toBeLessThan(parseFloat(last!))
    last = now
  }
  await page.keyboard.press("Escape")
  await expect(solid).toHaveCount(0)

  const box = (await chart.boundingBox())!
  await page.mouse.move(box.x + 2, box.y + box.height / 2)
  await expect(chart.getByText("Jan 5, 2026").last()).toBeVisible()

  const heights = () =>
    page.locator("svg:visible > g > [data-column]").evaluateAll((lines) => lines.map((line) => line.getAttribute("y2")).join())
  const year = await heights()
  await page.getByText("1M", { exact: true }).click()
  await expect(page.getByRole("group", { name: "Total cash in 30 days" })).toBeVisible()
  await expect.poll(heights).not.toBe(year)
})

test("a row's problem is settled under it, undone, and folded away", async ({ page }) => {
  await page.goto("/view/data-table")
  await expect(page.getByText("1 charge needs you")).toBeVisible()
  await page.getByRole("button", { name: "Ask for refund" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("status").filter({ hasText: "Refund asked, $39.00 on its way back" })).toBeVisible()
  await expect(page.getByText("Nothing needs you")).toBeVisible()
  // The button that was pressed has gone, and focus went on to the one in its place.
  const undo = page.getByRole("button", { name: "Undo" })
  await expect(undo).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByText("1 charge needs you")).toBeVisible()
  await expect(page.getByRole("button", { name: "Keep both" })).toBeFocused()

  const fold = page.getByRole("button", { name: "Details Kestrel Fitness" })
  await expect(fold).toHaveAttribute("aria-expanded", "true")
  await fold.click()
  await expect(fold).toHaveAttribute("aria-expanded", "false")
  await expect(page.getByRole("button", { name: "Keep both" })).toBeHidden()
  // Opening the detail is not opening the row.
  await expect(page.getByText("Choose a transaction to open it.")).toBeVisible()
})

test("on a phone the detail stays in view while the columns scroll", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto("/view/data-table")
  const notice = page.locator('[data-slot="data-table-notice"]')
  const before = (await notice.boundingBox())!
  expect(before.x + before.width).toBeLessThanOrEqual(375)
  await page.locator("[data-scroller]").evaluate((scroller) => scroller.scrollTo({ left: 200 }))
  expect((await notice.boundingBox())!.x).toBeCloseTo(before.x, 0)
})

test("ticks fill by whole marks, from the first to the last", async ({ page }) => {
  for (const width of [340, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/view/usage-meter")
    await page.getByText("Ticks", { exact: true }).click()
    const meters = page.getByRole("meter")
    await expect(meters).toHaveCount(2)
    for (const meter of await meters.all()) {
      const { fill, ticks, tick, bar } = await meter.evaluate((element) => {
        const row = element.querySelector<HTMLElement>("span > span")!
        const style = getComputedStyle(row)
        return {
          bar: row.clientWidth,
          fill: row.querySelector(":scope > span:last-child")!.getBoundingClientRect().width,
          ticks: Number(style.getPropertyValue("--ticks")),
          tick: parseFloat(style.getPropertyValue("--tick")),
        }
      })
      const pitch = (bar - tick) / (ticks - 1)
      expect(pitch).toBeGreaterThan(tick + 1)
      const marks = (fill + 1) / pitch
      expect(Math.abs(marks - Math.round(marks))).toBeLessThan(0.05)
      expect(Math.round(marks)).toBe(Math.round((13.5 / 40) * ticks))
    }
  }
})
