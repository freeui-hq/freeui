import type { Page } from "@playwright/test"

import { expect, test } from "./helpers"

const card = (page: Page, name: RegExp) => page.getByRole("region", { name })
/** The newest toast is on top. */
const undo = (page: Page) => page.getByRole("button", { name: "Undo" }).first().click()

/** Adds $100 of shopping on the card, from the overview. */
async function spend(page: Page) {
  await page.getByRole("button", { name: "Transaction", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "Add a transaction" })
  await dialog.getByLabel("Amount").fill("100")
  await dialog.getByLabel("Description").fill("A test of the till")
  await dialog.getByLabel("Category").selectOption("Shopping")
  await dialog.getByRole("button", { name: "Add transaction" }).click()
}

test("a transaction counts on every page, and stays after a reload", async ({ page }) => {
  await page.goto("/")
  await expect(card(page, /^Left to spend/)).toContainText("$2,218.93")
  await expect(card(page, /^Net worth/)).toContainText("$77,508.64")
  await spend(page)
  await expect(card(page, /^Left to spend/)).toContainText("$2,118.93")
  await expect(card(page, /^Net worth/)).toContainText("$77,408.64")

  await page.reload()
  await expect(card(page, /^Left to spend/)).toContainText("$2,118.93")

  await page.goto("/transactions")
  await page.getByRole("searchbox", { name: "Search transactions" }).fill("test of the till")
  await expect(page.getByRole("status").first()).toHaveText("1 of 509 transactions")
})

test("Undo takes a transaction back", async ({ page }) => {
  await page.goto("/")
  await spend(page)
  await expect(card(page, /^Left to spend/)).toContainText("$2,118.93")
  await undo(page)
  await expect(card(page, /^Left to spend/)).toContainText("$2,218.93")
})

test("a form that is not filled in says what is missing", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Transaction", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "Add a transaction" })
  await dialog.getByRole("button", { name: "Add transaction" }).click()
  await expect(dialog.getByLabel("Amount")).toBeFocused()
  await expect(dialog.getByLabel("Amount")).toHaveAccessibleDescription("Enter an amount above zero, such as 12.50.")
  await expect(dialog.getByLabel("Description")).toHaveAccessibleDescription("Say what it was for.")
})

test("a transaction can be changed and deleted from its receipt", async ({ page }) => {
  await page.goto("/transactions")
  await page.getByRole("searchbox", { name: "Search transactions" }).fill("Thanksgiving")
  await page.getByRole("button", { name: /Juniper Market/ }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Edit" }).click()
  const dialog = page.getByRole("dialog", { name: "Edit transaction" })
  await expect(dialog.getByLabel("Amount")).toHaveValue("131.09")
  await dialog.getByLabel("Description").fill("Turkey, mostly")
  await dialog.getByRole("button", { name: "Save" }).click()
  await page.getByRole("button", { name: /Turkey, mostly/ }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Edit" }).click()
  await page.getByRole("dialog", { name: "Edit transaction" }).getByRole("button", { name: "Delete" }).click()
  await expect(page.getByText("No transactions match")).toBeVisible()
  await undo(page)
  await expect(page.getByRole("button", { name: /Turkey, mostly/ })).toBeVisible()
})

test("money moves between two accounts, never more than there is", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Move money" }).click()
  const dialog = page.getByRole("dialog", { name: "Move money" })
  await dialog.getByLabel("Amount").fill("99999")
  await dialog.getByRole("button", { name: /^Move/ }).click()
  await expect(dialog.getByLabel("Amount")).toHaveAccessibleDescription("There is $9,507.20 in everyday checking.")
  await dialog.getByLabel("Amount").fill("250")
  await dialog.getByRole("button", { name: "Move $250.00" }).click()
  await expect(page.getByRole("link", { name: /Everyday checking/ })).toContainText("$9,257.20")
  await expect(page.getByRole("link", { name: /Rainy day savings/ })).toContainText("$25,997.66")
  await expect(card(page, /^Net worth/)).toContainText("$77,508.64")
})

test("an overdue bill can be paid where it is mentioned", async ({ page }) => {
  await page.goto("/")
  const attention = card(page, /needs your attention/i)
  await expect(attention).toContainText("Kestrel Fitness could not take its payment")
  await attention.getByRole("button", { name: "Pay $39.00" }).click()
  await expect(attention).not.toContainText("Kestrel Fitness")
  await undo(page)
  await expect(attention).toContainText("Kestrel Fitness")
})

test("a bank's file is read, looked over and added", async ({ page }) => {
  await page.goto("/transactions")
  await page.getByRole("button", { name: "Import" }).click()
  const dialog = page.getByRole("dialog", { name: "Import transactions" })
  await dialog.getByLabel(/Choose a file/).setInputFiles({
    name: "december.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("Date,Description,Amount\n2026-12-08,Harbor Pharmacy,-14.80\n2026-12-09,Lantern Coffee,-5.75\nsoon,Nothing,-1"),
  })
  // The coffee is already here, so it is left out, and the last line cannot be read.
  await expect(dialog.getByRole("checkbox")).toHaveCount(2)
  await expect(dialog).toContainText("Line 4 was left out: the date could not be read.")
  await dialog.getByRole("button", { name: "Add 1 transaction" }).click()
  await expect(page.getByText("509 transactions", { exact: true })).toBeVisible()
})
