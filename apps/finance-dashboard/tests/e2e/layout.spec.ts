import type { Locator } from "@playwright/test"

import { expect, test } from "./helpers"

/* What is where on a page, wide and on a phone. */

const WIDE = { width: 1440, height: 900 }

/** The pages with panels side by side. */
const SIDE_BY_SIDE = ["/", "/accounts", "/accounts/checking", "/cards", "/bills", "/goals", "/investments", "/investments/kite", "/reports"]

test("panels side by side have their titles on one line", async ({ page, isMobile }) => {
  test.skip(isMobile, "On a phone there are none.")
  test.slow()
  await page.setViewportSize(WIDE)
  for (const path of SIDE_BY_SIDE) {
    await page.goto(path)
    const missed = await page.getByRole("main").evaluate((main) => {
      const panels = [...main.querySelectorAll(":is(section, li):has(h2, dt)")].map((panel) => {
        const title = document.createRange()
        title.selectNodeContents(panel.querySelector("h2, dt")!)
        const { top, height } = title.getBoundingClientRect()
        return { name: title.toString(), box: panel.getBoundingClientRect(), middle: top + height / 2 }
      })
      return panels.flatMap(({ name, box, middle }) =>
        panels
          .filter((other) => other.box.left >= box.right && Math.abs(other.box.top - box.top) < 3)
          .filter((other) => Math.abs(other.middle - middle) > 2)
          .map((other) => `${name} and ${other.name}`)
      )
    })
    expect(missed, path).toEqual([])
  }
})

test("the overview on a phone begins with what needs doing, and has less of everything", async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize(WIDE)
  await page.goto("/")
  const region = (name: RegExp) => page.getByRole("region", { name })
  const [attention, worth] = await Promise.all([region(/^Needs/).boundingBox(), region(/^Net worth/).boundingBox()])
  expect(attention!.y < worth!.y).toBe(isMobile)
  await expect(region(/^Recent/).getByRole("listitem")).toHaveCount(isMobile ? 5 : 16)
  await expect(region(/^Upcoming/).getByRole("listitem")).toHaveCount(isMobile ? 4 : 11)
  const account = await page.getByRole("list", { name: "Accounts" }).getByRole("listitem").first().boundingBox()
  expect(account!.height < 80).toBe(isMobile)
})

test("spending is on five categories, and on all the others together", async ({ page }) => {
  await page.goto("/")
  const spent = page.getByRole("region", { name: "Spending by category" }).getByRole("listitem").getByRole("link")
  await expect(spent).toHaveCount(6)
  await expect(spent.last()).toHaveAccessibleName("Other, $565.25, 12% of spending, down 51% from the period before")
  await spent.last().click()
  await expect(page).toHaveURL("/transactions?month=2026-11")
})

test("the figures over the bills are of the month that is chosen", async ({ page }) => {
  await page.goto("/bills")
  await expect(page.getByRole("region", { name: "December's bills" })).toContainText("7 of December's 9 bills")
  await page.getByRole("button", { name: /^Next month/ }).click()
  const january = page.getByRole("region", { name: "January's bills" })
  await expect(january).toContainText("January's 9 bills")
  await expect(january).not.toContainText("Kestrel Fitness")
})

/** Where something on the screen begins and ends, from the top down. */
async function ends(part: Locator) {
  const { y, height } = (await part.boundingBox())!
  return { top: y, bottom: y + height }
}

for (const [width, height] of [[390, 664], [360, 640]] as const) {
  test(`what to ask Halcyon fits a window ${width} wide and ${height} high`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto("/assistant")
    const main = page.getByRole("main")
    const questions = await main.getByRole("listitem").getByRole("button").all()
    const box = await ends(main.locator("form"))
    const bar = await ends(page.getByRole("navigation", { name: "Shortcuts" }))
    expect(questions.length).toBeGreaterThanOrEqual(3)
    for (const question of questions) {
      const { top, bottom } = await ends(question)
      expect(top).toBeGreaterThan(box.bottom)
      expect(bottom).toBeLessThan(bar.top)
    }
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0)
  })
}

test("what to ask next fits a wide window", async ({ page, isMobile }) => {
  test.skip(isMobile, "On a phone it goes on past the edge.")
  await page.goto("/assistant")
  await page.getByPlaceholder("Ask a question").fill("What can you do?")
  await page.getByPlaceholder("Ask a question").press("Enter")
  const next = page.getByRole("list", { name: "Ask next" })
  await expect(next.getByRole("listitem")).toHaveCount(4)
  expect(await next.evaluate((list) => list.scrollWidth - list.clientWidth)).toBe(0)
})
