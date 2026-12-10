import type { Locator, Page } from "@playwright/test"

import { expect, test } from "./helpers"

/* Taking Amara's money out, and putting in your own. */

/** Clears everything, as anyone would in Settings, which leads to the overview. */
async function startWithNothing(page: Page) {
  await page.goto("/settings")
  await page.getByRole("button", { name: "Hold to clear it all" }).press("Enter", { delay: 1600 })
  await expect(page).toHaveURL("/")
}

/** Presses a control as a keyboard does, since on a phone a toast can be in the way of a finger. */
const press = (control: Locator) => control.press("Enter")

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

test("an account of your own can be added, opened, changed and removed", async ({ page }) => {
  await page.goto("/accounts")
  await page.getByRole("button", { name: "Add an account" }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByText("Savings").click()
  await dialog.getByRole("button", { name: "Add account" }).click()
  await expect(dialog.getByLabel("Name")).toBeFocused()
  await expect(dialog.getByLabel("Name")).toHaveAccessibleDescription("Give it a name.")
  await dialog.getByLabel("Name").fill("Holiday pot")
  await dialog.getByLabel("What is in it now").fill("1200")
  await dialog.getByLabel("Interest a year").fill("3.5")
  await dialog.getByRole("button", { name: "Add account" }).click()
  await expect(page.getByRole("region", { name: "Net worth" })).toContainText("$78,708.64")

  // Its page is there for anyone who comes back to it, though the server has never heard of it.
  await page.getByRole("link", { name: /Holiday pot/ }).click()
  const heading = page.getByRole("heading", { level: 1 })
  await expect(heading).toHaveText("Holiday pot")
  await page.reload()
  await expect(heading).toHaveText("Holiday pot")
  await expect(page).toHaveTitle(/^Holiday pot/)
  await expect(page.getByRole("main")).toContainText("$1,200.00")

  await page.getByRole("button", { name: "Change", exact: true }).click()
  await expect(dialog.getByLabel("Interest a year")).toHaveValue("3.5")
  await dialog.getByLabel("Name").fill("Beach pot")
  await dialog.getByLabel("What is in it now").fill("1500")
  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(heading).toHaveText("Beach pot")
  await expect(page.getByRole("main")).toContainText("$1,500.00")

  await page.getByRole("button", { name: "Change", exact: true }).click()
  await dialog.getByRole("button", { name: "Remove" }).click()
  await dialog.getByRole("button", { name: "Remove account" }).click()
  await expect(page).toHaveURL("/accounts")
  await expect(page.getByRole("link", { name: /Beach pot/ })).toBeHidden()
  await page.getByRole("button", { name: "Undo" }).first().click()
  await expect(page.getByRole("link", { name: /Beach pot/ })).toBeVisible()
})

test("removing an account says what goes with it, and takes it", async ({ page }) => {
  await page.goto("/accounts/checking")
  await page.getByRole("button", { name: "Change", exact: true }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("button", { name: "Remove" }).click()
  for (const what of ["125 transactions", "10 monthly payments", "Halcyon Debit", "$68,001.44"]) await expect(dialog).toContainText(what)
  await dialog.getByRole("button", { name: "Keep it" }).click()
  await dialog.getByRole("button", { name: "Remove" }).click()
  await dialog.getByRole("button", { name: "Remove account" }).click()
  await expect(page).toHaveURL("/accounts")
  await expect(page.getByRole("region", { name: "Net worth" })).toContainText("$68,001.44")
  await page.goto("/cards")
  await expect(page.getByRole("radio")).toHaveCount(1)
})

test("a transaction asks for an account first, and then for itself", async ({ page }) => {
  await startWithNothing(page)
  await page.getByRole("button", { name: /^Add( a transaction)?$/ }).first().click()
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("button", { name: "Add an account" }).click()
  await dialog.getByLabel("Name").fill("Daily")
  await dialog.getByLabel("What is in it now").fill("900")
  await dialog.getByRole("button", { name: "Add account" }).click()
  await dialog.getByLabel("Amount").fill("12.50")
  await dialog.getByLabel("Description").fill("Lunch")
  await expect(dialog.getByLabel("Account")).toHaveValue(/^added-/)
  // What came before the account was added is in its balance, which stays as it is.
  await dialog.getByLabel("Date").fill("2026-11-30")
  await expect(dialog.getByLabel("Date")).toHaveAccessibleDescription(/its balance stays as it is/)
  await dialog.getByRole("button", { name: "Add transaction" }).click()
  await page.goto("/accounts")
  await expect(page.getByRole("link", { name: /Daily/ })).toContainText("$900.00")
  await page.goto("/transactions")
  await expect(page.getByRole("button", { name: /Lunch/ })).toBeVisible()
  // Checking comes with a card.
  await page.goto("/cards")
  await expect(page.getByRole("radio", { name: /Daily card/ })).toBeChecked()
})

test("a bill can be added, changed, paid and stopped, and pay can arrive", async ({ page }) => {
  await page.goto("/bills")
  const dialog = page.getByRole("dialog")
  const list = page.getByRole("region", { name: "All of December" })
  const add = async (kind: string, name: string, amount: string, day: string) => {
    await page.getByRole("button", { name: "Add a bill" }).click()
    await dialog.getByRole("radio", { name: kind, exact: true }).click()
    await dialog.getByLabel("Name").fill(name)
    await dialog.getByLabel("Amount").fill(amount)
    await dialog.getByLabel("Day of the month").selectOption(day)
    await dialog.getByRole("button", { name: /^Add/ }).click()
  }

  // It begins today, so one that falls on an earlier day is not late already.
  await add("Subscription", "Tidal Radio", "9", "2")
  await expect(list).not.toContainText("Tidal Radio")
  await add("Bill", "Heating", "30", "28")
  const heating = list.getByRole("listitem").filter({ hasText: "Heating" })
  await expect(heating).toContainText("Due on Dec 28")
  await press(heating.getByRole("button", { name: "Change Heating" }))
  await dialog.getByLabel("Amount").fill("35")
  await dialog.getByRole("button", { name: "Save" }).click()
  await press(heating.getByRole("button", { name: "Pay now for Heating" }))
  await expect(page.getByText("Paid Heating").first()).toBeVisible()
  await expect(heating).toContainText("Dec 9")
  await expect(heating).toContainText("$35.00")

  await add("Pay", "Wages", "900", "9")
  const wages = list.getByRole("listitem").filter({ hasText: "Wages" })
  await press(wages.getByRole("button", { name: "It arrived for Wages" }))
  await expect(wages).toContainText("+$900.00")
  await expect(wages.getByRole("button", { name: /^It arrived/ })).toBeHidden()

  // What has been paid stays paid, and nothing more is asked for.
  await expect(list).toContainText("2 days overdue")
  await press(list.getByRole("button", { name: "Change Kestrel Fitness" }))
  await dialog.getByRole("button", { name: "Stop it" }).click()
  await expect(list).not.toContainText("Kestrel Fitness")
  await press(page.getByRole("button", { name: "Next month, January 2027" }))
  await expect(page.getByRole("region", { name: "All of January" })).not.toContainText("Kestrel Fitness")
  await press(page.getByRole("button", { name: "This month" }))
  await press(page.getByRole("button", { name: "Previous month, November 2026" }))
  await expect(page.getByRole("region", { name: "All of November" })).toContainText("Kestrel Fitness")
})

test("a goal says what it is for, which can be changed and taken away", async ({ page }) => {
  await page.goto("/goals")
  const goal = page.getByRole("list", { name: "Goals" }).getByRole("listitem").filter({ hasText: "A place of our own" })
  const dialog = page.getByRole("dialog")
  const note = async (from: string, to: string) => {
    await goal.getByRole("button", { name: "Add money" }).click()
    await dialog.getByRole("radio", { name: "Change" }).click()
    await expect(dialog.getByLabel("Note")).toHaveValue(from)
    await dialog.getByLabel("Note").fill(to)
    await dialog.getByRole("button", { name: "Save" }).click()
  }
  await expect(goal).toContainText("Ten percent of something small, near the water.")
  await note("Ten percent of something small, near the water.", "A houseboat.")
  await expect(goal).toContainText("A houseboat.")
  await page.reload()
  await note("A houseboat.", "")
  await expect(goal).not.toContainText("A houseboat.")
  await page.getByRole("button", { name: "Undo" }).first().click()
  await expect(goal).toContainText("A houseboat.")
})
