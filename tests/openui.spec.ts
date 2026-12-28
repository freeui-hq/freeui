import { expect, test, type Page } from "@playwright/test"

import { openuiAnswers } from "../lib/openui-answers"

// The answers at /docs/openui, played as a model would write them. Half-written lines must not
// break the page, and nothing on it may shrink or vanish while the rest is on its way.

const demo = (page: Page) => page.locator("[data-openui-demo]")

async function open(page: Page, ask: string) {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  await page.goto("/docs/openui", { waitUntil: "networkidle" })
  await demo(page).getByText(ask, { exact: true }).click()
  return errors
}

const done = (page: Page) => expect(demo(page).locator("[data-streaming=false]")).toBeVisible({ timeout: 30_000 })

for (const answer of openuiAnswers) {
  test(`${answer.id} streams without errors or jumps`, async ({ page }) => {
    const errors = await open(page, answer.ask)
    const drops = await page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const found: string[] = []
          const box = document.querySelector("[data-openui-demo] [data-streaming]")!
          let before: number[] = []
          const look = () => {
            const pieces = Array.from(box.querySelector("header")?.parentElement?.children ?? [])
            const now = pieces.map((piece) => piece.getBoundingClientRect().height)
            before.forEach((height, at) => {
              if ((now[at] ?? 0) < height - 2) found.push(`${pieces[at]?.textContent?.slice(0, 30)}: ${height} to ${now[at] ?? "gone"}`)
            })
            before = now
            if (box.getAttribute("data-streaming") === "true") requestAnimationFrame(look)
            else resolve(found)
          }
          look()
        })
    )
    await done(page)
    expect(drops).toEqual([])
    expect(errors).toEqual([])
  })

  test(`${answer.id} fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page, answer.ask)
    await done(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  })
}

test("an approval waits for the whole answer, then reaches the app", async ({ page }) => {
  await open(page, "Send the launch email")
  const card = demo(page).locator("[data-slot=approval-card]")
  await card.waitFor()
  expect(await card.evaluate((element) => Boolean(element.closest("[inert]")))).toBe(true)
  await done(page)
  await card.getByRole("button", { name: /deny/i }).click()
  await expect(demo(page).getByRole("status").first()).toBeVisible()
  const confirm = card.getByRole("button", { name: /deny/i })
  if (await confirm.count()) await confirm.last().click()
  await expect(demo(page).getByText("Your app gets: Denied: Send the launch email to 1,240 customers")).toBeVisible()
})

test("a form sends what was typed", async ({ page }) => {
  await open(page, "Plan two days in Porto")
  await done(page)
  await demo(page).getByLabel("Your name").fill("Ines")
  await demo(page).getByLabel("Nights").fill("2")
  await demo(page).getByRole("button", { name: "Search" }).click()
  await expect(demo(page).getByText("Your app gets: Find a hotel. Your name: Ines; Nights: 2; Breakfast included: yes")).toBeVisible()
})

test("a plan runs with the steps as they were left", async ({ page }) => {
  await open(page, "Send the launch email")
  await done(page)
  await demo(page).getByRole("button", { name: /^run/i }).click()
  await expect(demo(page).getByText(/Your app gets: Run the plan "After it is sent": 1\. Watch replies/)).toBeVisible()
})
