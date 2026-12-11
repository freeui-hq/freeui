import { expect, test } from "./helpers"

test("what narrows the transactions is in their address, through a reload and Back", async ({ page }) => {
  await page.goto("/transactions?category=Dining&month=2026-11")
  const count = page.getByRole("status").first()
  await expect(count).toHaveText("14 of 46 transactions")

  const search = page.getByRole("searchbox", { name: "Search transactions" })
  await search.fill("lantern")
  await expect(page).toHaveURL("/transactions?category=Dining&month=2026-11&q=lantern")
  await page.reload()
  await expect(count).toHaveText("6 of 46 transactions")
  await expect(search).toHaveValue("lantern")

  await page.goto("/accounts")
  await page.goBack()
  await expect(count).toHaveText("6 of 46 transactions")
  await page.getByRole("button", { name: "Clear November 2026" }).click()
  await expect(page).toHaveURL("/transactions?category=Dining&q=lantern")
  await page.goForward()
  await expect(page).toHaveURL("/accounts")
})

test("a range the table counts back from today goes in place of a month", async ({ page }) => {
  await page.goto("/transactions?month=2026-10")
  await page.getByRole("radio", { name: "Last 30 days" }).click()
  await expect(page).toHaveURL("/transactions?range=30d")
  await expect(page.getByRole("button", { name: /^Clear [A-Z]/ })).toHaveCount(0)
})

test("the month of the budgets is in their address", async ({ page }) => {
  await page.goto("/budgets?month=2026-10")
  await expect(page.getByRole("region", { name: "Over budget in October" })).toBeVisible()
  await page.getByRole("button", { name: /^Previous month/ }).click()
  await expect(page).toHaveURL("/budgets?month=2026-09")
  await page.reload()
  await expect(page.getByRole("region", { name: "Left over from September" })).toBeVisible()
  await page.getByRole("button", { name: "This month" }).click()
  await expect(page).toHaveURL("/budgets")
  // One there is nothing to show for is as good as none.
  await page.goto("/budgets?month=2031-40")
  await expect(page.getByRole("region", { name: "Left to spend in December" })).toBeVisible()
})

test("the month of the bills is in their address, and so is the day chosen", async ({ page }) => {
  await page.goto("/bills?month=2027-01")
  const newYear = page.getByRole("gridcell", { name: /^Friday, January 1\b/ })
  await newYear.click()
  await expect(page).toHaveURL("/bills?month=2027-01&day=01")
  await page.reload()
  await expect(page.getByRole("region", { name: "Friday, January 1" })).toContainText("Rent")
  // Another month is a key away, and leaves the day behind.
  await newYear.focus()
  await page.keyboard.press("PageUp")
  await expect(page.getByRole("gridcell", { name: /^Tuesday, December 1\b/ })).toBeFocused()
  await expect(page.getByRole("region", { name: "All of December" })).toBeVisible()
  await expect(page).toHaveURL("/bills")
})

test("the period of the reports is in their address", async ({ page }) => {
  await page.goto("/reports?period=12")
  const period = page.getByRole("radiogroup", { name: "Period" })
  await expect(period.getByRole("radio", { name: "12 months" })).toBeChecked()
  await period.getByRole("radio", { name: "Last month" }).click()
  await expect(page).toHaveURL("/reports?period=last")
  await page.reload()
  await expect(page.getByRole("region", { name: "November 2026" })).toBeVisible()
})
