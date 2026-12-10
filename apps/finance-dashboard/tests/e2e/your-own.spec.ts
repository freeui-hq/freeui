import type { Page } from "@playwright/test"

import { expect, test } from "./helpers"

/* Taking Amara's money out, and putting in your own. */

/** Clears everything, as anyone would in Settings, which leads to the overview. */
async function startWithNothing(page: Page) {
  await page.goto("/settings")
  await page.getByRole("button", { name: "Hold to clear it all" }).press("Enter", { delay: 1600 })
  await expect(page).toHaveURL("/")
}

test("starting with nothing leaves who you are, and can be undone", async ({ page }) => {
  await startWithNothing(page)
  const main = page.getByRole("main")
  await expect(main).not.toContainText("Everyday checking")
  await page.getByRole("button", { name: "Undo" }).first().click()
  await expect(main).toContainText("Everyday checking")

  await startWithNothing(page)
  await page.reload()
  await expect(main).not.toContainText("Everyday checking")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Amara")
})

test("what was downloaded can be brought back, and nothing else can", async ({ page }) => {
  await page.goto("/settings")
  const downloading = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download", exact: true }).click()
  const copy = await (await downloading).path()

  await startWithNothing(page)
  await page.goto("/settings")
  const file = page.getByLabel("A copy of your data")
  await file.setInputFiles({ name: "december.csv", mimeType: "text/csv", buffer: Buffer.from("Date,Amount\n2026-12-08,-3") })
  await expect(page.getByText("That is not a file you downloaded here.")).toBeVisible()

  await file.setInputFiles(copy)
  await expect(page.getByText("With 4 accounts, 508 transactions, 13 monthly payments, 9 budgets, and 4 goals.")).toBeVisible()
  await page.getByRole("button", { name: "Use this copy" }).click()
  await page.goto("/")
  await expect(page.getByRole("region", { name: /^Net worth/ })).toContainText("$77,508.64")
})
