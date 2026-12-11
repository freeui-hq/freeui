import type { Locator } from "@playwright/test"

import { expect, PAGES, test } from "./helpers"

/** Examples rather than anyone's money. */
const EXAMPLES = ["Can I afford a $400 desk?", "Anything over $500, on any account."]

for (const { path } of PAGES.filter(({ path }) => !path.includes("sign") && !path.includes("password"))) {
  test(`${path} shows no amount while amounts are hidden`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("halcyon-private", "1"))
    await page.goto(path)
    await expect(page.locator("html")).toHaveAttribute("data-private", "")

    const readable = await page.evaluate(() => {
      const found = []
      const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (texts.nextNode()) {
        const text = texts.currentNode.textContent ?? ""
        const element = texts.currentNode.parentElement!
        if (!/\$\s?\d/.test(text)) continue
        // Screen readers still hear amounts: hiding is for people looking at the screen.
        if (element.closest("script, style, .sr-only, [hidden]")) continue
        const { width, height } = element.getBoundingClientRect()
        if (width < 2 || height < 2 || !element.checkVisibility()) continue
        let blurred = false
        for (let each: Element | null = element; each; each = each.parentElement) {
          if (getComputedStyle(each).filter.includes("blur")) blurred = true
        }
        if (!blurred) found.push(text.trim().slice(0, 60))
      }
      return [...new Set(found)]
    })
    expect(readable.filter((text) => !EXAMPLES.includes(text))).toEqual([])
  })
}

/** Whether something is blurred, or in something that is. */
const isBlurred = (what: Locator) =>
  what.evaluate((element) => {
    for (let each: Element | null = element; each; each = each.parentElement) {
      if (getComputedStyle(each).filter.includes("blur")) return true
    }
    return false
  })

test("dates can be read while amounts are hidden", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("halcyon-private", "1"))
  await page.goto("/")
  const gym = page.getByRole("region", { name: "Upcoming bills" }).getByRole("listitem").first()
  expect(await isBlurred(gym.getByText("$39.00"))).toBe(true)
  expect(await isBlurred(gym.getByText("7", { exact: true }))).toBe(false)
  const goals = page.getByRole("region", { name: "Savings goals" })
  expect(await isBlurred(goals.getByText("$12,400 of $15,000"))).toBe(true)
  expect(await isBlurred(goals.getByText("By November 2027"))).toBe(false)
})
