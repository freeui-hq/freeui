import type { Page } from "@playwright/test"

import { expect, test } from "./helpers"

/** The line over the list: how many there are, and what they brought in and took out. */
const line = (page: Page) => page.getByRole("paragraph").filter({ has: page.getByRole("status") })

test("the totals count what the other pages do", async ({ page }) => {
  await page.goto("/transactions")
  // Neither a transfer nor the card's payment is money in or out.
  await expect(line(page)).toContainText("508 transactions·$70,984.86 in·$49,826.20 out")
  // The jacket that went back was never spent.
  await page.goto("/transactions?category=Shopping&month=2026-11")
  await expect(line(page)).toContainText("$0.00 in·$420.50 out")
})

test("the totals of one account count what was moved into it and out", async ({ page }) => {
  await page.goto("/accounts/checking")
  const month = page.getByRole("region", { name: "December so far" })
  await expect(month).toContainText("Came in$2,650.00")
  await expect(month).toContainText("Went out$3,446.40")
  await page.goto("/transactions?account=checking&month=2026-12")
  await expect(line(page)).toContainText("$2,650.00 in·$3,446.40 out")
})

test("figures lead to the transactions behind them, which come to the same", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: /^Dining, \$348\.97/ }).click()
  await expect(page).toHaveURL("/transactions?category=Dining&month=2026-11")
  await expect(line(page)).toContainText("$348.97 out")

  await page.goto("/budgets?month=2026-11")
  await page.getByRole("button", { name: /^Travel/ }).click()
  await page.getByRole("dialog", { name: "Travel" }).getByRole("link", { name: /^View all/ }).click()
  await expect(line(page)).toContainText("$586.40 out")

  await page.goto("/reports")
  await page.getByRole("link", { name: /^Groceries/ }).first().click()
  await expect(line(page)).toContainText("$3,133.95 out")
  await page.goBack()
  await page.getByRole("link", { name: /^Juniper Market/ }).click()
  await expect(line(page)).toContainText("27 transactions·$0.00 in·$2,738.82 out")

  await page.goto("/accounts/checking")
  await page.getByRole("region", { name: "December so far" }).getByRole("link", { name: /^View all/ }).click()
  await expect(line(page)).toContainText("$2,650.00 in·$3,446.40 out")

  await page.goto("/assistant")
  const ask = page.getByPlaceholder("Ask a question")
  await ask.fill("how much did i spend on dining in november")
  await ask.press("Enter")
  await page.getByRole("region", { name: "Dining by month" }).getByRole("link", { name: "Transactions" }).click()
  await expect(line(page)).toContainText("$348.97 out")
})

test("an address that asks for what there is none of says how to see the rest", async ({ page }) => {
  await page.goto("/transactions?name=Nowhere")
  await expect(page.getByRole("region", { name: "No transactions match" })).toBeVisible()
  await page.getByRole("button", { name: "Clear Nowhere" }).click()
  await expect(line(page)).toContainText("508 transactions")
})

test("on the narrowest phone, what is pending says so without cutting its category short", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto("/transactions?status=pending")
  const rows = page.getByRole("table", { name: "Activity" }).getByRole("row").filter({ hasText: "Pending" })
  await expect(rows).toHaveCount(3)
  for (const [i, category] of ["Groceries", "Dining", "Shopping"].entries()) {
    const text = rows.nth(i).getByText(category, { exact: true }).filter({ visible: true })
    expect(await text.evaluate((each) => each.scrollWidth <= each.clientWidth)).toBe(true)
    await expect(rows.nth(i).getByText("Pending").filter({ visible: true })).toHaveCount(1)
  }
})
