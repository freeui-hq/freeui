import type { Page } from "@playwright/test"

import { expect, ready, test } from "./helpers"

const card = (page: Page, name: RegExp) => page.getByRole("region", { name })
/** The newest toast is on top. */
const undo = (page: Page) => page.getByRole("button", { name: "Undo" }).first().click()

/** Adds $100 of shopping on the card, from the overview or from another page that has a way to. */
async function spend(page: Page, button = "Transaction") {
  await page.getByRole("button", { name: button, exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "Add a transaction" })
  await dialog.getByLabel("Amount").fill("100")
  await dialog.getByLabel("Description").fill("A test of the till")
  await dialog.getByLabel("Category").selectOption("Shopping")
  await dialog.getByRole("button", { name: "Add transaction" }).click()
}

test("a transaction counts on every page, and stays after a reload", async ({ page }) => {
  await page.goto("/")
  await expect(card(page, /^Left to spend/)).toContainText("$1,816.95")
  await expect(card(page, /^Net worth/)).toContainText("$77,508.64")
  await spend(page)
  await expect(card(page, /^Left to spend/)).toContainText("$1,716.95")
  await expect(card(page, /^Net worth/)).toContainText("$77,408.64")

  await page.reload()
  await expect(card(page, /^Left to spend/)).toContainText("$1,716.95")

  await page.goto("/transactions")
  await page.getByRole("searchbox", { name: "Search transactions" }).fill("test of the till")
  await expect(page.getByRole("status").first()).toHaveText("1 of 509 transactions")
})

test("a page that people come back to has what was changed since they left it", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "View all transactions" }).click()
  await expect(page).toHaveURL("/transactions")
  await spend(page, "Add transaction")
  await expect(page.getByRole("button", { name: /^A test of the till/ })).toBeVisible()
  await page.goBack()
  await expect(card(page, /^Net worth/)).toContainText("$77,408.64")
  await expect(card(page, /^Left to spend/)).toContainText("$1,716.95")
})

test("what was changed is in the first figures that show", async ({ page }) => {
  await page.goto("/")
  await spend(page)
  await expect(card(page, /^Left to spend/)).toContainText("$1,716.95")
  await page.addInitScript(() => {
    const seen: string[] = []
    const look = () => {
      for (const each of document.querySelectorAll('main [data-slot="number-ticker"]')) {
        if (each.checkVisibility({ visibilityProperty: true })) seen.push(each.textContent)
      }
      requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
    Object.assign(window, { seen })
  })
  await page.reload()
  await expect(card(page, /^Left to spend/)).toContainText("$1,716.95")
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen)
  expect(seen).toContain("$1,716.95")
  expect(seen).not.toContain("$1,816.95")
})

test("Undo takes a transaction back", async ({ page }) => {
  await page.goto("/")
  await spend(page)
  await expect(card(page, /^Left to spend/)).toContainText("$1,716.95")
  await undo(page)
  await expect(card(page, /^Left to spend/)).toContainText("$1,816.95")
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

test("a transaction is what its description says it is, until someone says otherwise", async ({ page }) => {
  await page.goto("/transactions")
  await page.getByRole("button", { name: "Add transaction" }).click()
  const dialog = page.getByRole("dialog", { name: "Add a transaction" })
  const category = dialog.getByLabel("Category")
  await dialog.getByLabel("Description").fill("Juniper Market")
  await expect(category).toHaveValue("Groceries")
  await dialog.getByLabel("Description").fill("The chemist")
  await expect(category).toHaveValue("Health")
  await category.selectOption("Travel")
  await dialog.getByLabel("Description").fill("Juniper Market")
  await expect(category).toHaveValue("Travel")
})

test("an amount is read as it was meant, and asked about when it could mean two things", async ({ page }) => {
  await page.goto("/transactions")
  await page.getByRole("button", { name: "Add transaction" }).click()
  const dialog = page.getByRole("dialog", { name: "Add a transaction" })
  const amount = dialog.getByLabel("Amount")
  await dialog.getByLabel("Description").fill("A test of the till")
  await amount.fill("1.250")
  await dialog.getByRole("button", { name: "Add transaction" }).click()
  await expect(amount).toHaveAccessibleDescription(/^Is that \$1,250\.00 or \$1\.25/)
  await dialog.getByRole("button", { name: "$1,250.00" }).click()
  await expect(amount).toBeFocused()
  await expect(amount).toHaveValue("1,250.00")
  await amount.fill("1.250,50")
  await dialog.getByRole("button", { name: "Add transaction" }).click()
  await expect(page.getByText("$1,250.50 from Halcyon card.").first()).toBeVisible()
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
  await expect(dialog.getByLabel("Amount")).toHaveAccessibleDescription("There is $9,507.20 in Everyday checking.")
  await dialog.getByLabel("Amount").fill("250")
  await dialog.getByRole("button", { name: "Move $250.00" }).click()
  await expect(page.getByRole("link", { name: /Everyday checking/ })).toContainText("$9,257.20")
  await expect(page.getByRole("link", { name: /Rainy day savings/ })).toContainText("$25,997.66")
  await expect(card(page, /^Net worth/)).toContainText("$77,508.64")
})

test("money that the goals hold can be moved, and says so first", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Move money" }).click()
  const dialog = page.getByRole("dialog", { name: "Move money" })
  await dialog.getByLabel("From").selectOption("Rainy day savings")
  await dialog.getByLabel("Amount").fill("800")
  await expect(dialog.getByRole("status")).toBeEmpty()
  await dialog.getByLabel("Amount").fill("25000")
  await expect(dialog.getByRole("status")).toHaveText("$24,132.34 of that is set aside for your goals.")
  await dialog.getByRole("button", { name: "Move $25,000.00" }).click()
  await expect(card(page, /^Savings goals/)).toContainText("They hold $24,132.34 more than there is in savings.")
})

test("an edit of a transaction that another tab deleted says so", async ({ page, context }) => {
  const open = async (tab: Page) => {
    await tab.goto("/transactions")
    await ready(tab)
    await tab.getByRole("searchbox", { name: "Search transactions" }).fill("Thanksgiving")
    await tab.getByRole("button", { name: /Juniper Market/ }).click()
    await tab.getByRole("dialog").getByRole("button", { name: "Edit" }).click()
  }
  const other = await context.newPage()
  await open(other)
  await open(page)
  await page.getByRole("button", { name: "Delete" }).click()
  // Browsers take a moment to tell one tab what another has done.
  await expect(other.getByText("No transactions match")).toBeVisible()
  await other.getByRole("button", { name: "Save" }).click()
  await expect(other.getByText("That transaction is gone").first()).toBeVisible()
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

/** Opens a bank's file to look it over. */
async function importFile(page: Page, lines: string[]) {
  await page.goto("/transactions")
  await page.getByRole("button", { name: "Import" }).click()
  const dialog = page.getByRole("dialog", { name: "Import transactions" })
  await dialog.getByLabel(/Choose a file/).setInputFiles({
    name: "december.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(["Date,Description,Amount", ...lines].join("\n")),
  })
  return dialog
}

test("a bank's file is read, looked over and added", async ({ page }) => {
  const dialog = await importFile(page, [
    "12/08/26,POS DEBIT VISA CHECK CARD PURCHASE 12/08 HARBOR PHARMACY US*2K4Y12AB3 WWW.HARBORPHARMACY.EXAMPLE/BILL,-14.80",
    "12/09/26,Lantern Coffee,-5.75",
    "12/07/26,Refund from Linden & Co,28.00",
    "soon,Nothing,-1",
  ])
  // The coffee is already here, so it is left out, and the last line cannot be read.
  await expect(dialog.getByRole("checkbox", { checked: true })).toHaveCount(2)
  await expect(dialog.getByRole("checkbox", { checked: false })).toHaveCount(1)
  await expect(dialog).toContainText("Line 5. The date could not be read.")
  await expect(dialog.getByLabel("Category of Refund from Linden & Co")).toHaveValue("Shopping")
  const pharmacy = dialog.getByLabel(/^Category of POS DEBIT/)
  await expect(pharmacy).toHaveValue("Health")
  await pharmacy.selectOption("Groceries")
  await dialog.getByRole("button", { name: "Add 2 transactions" }).click()
  await expect(page.getByText("510 transactions", { exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: /^POS DEBIT/ })).toContainText("Groceries")
})

test("a file that holds years is looked over a hundred at a time", async ({ page }) => {
  const dialog = await importFile(
    page,
    Array.from({ length: 1234 }, (_, i) => `2026-11-${String((i % 28) + 1).padStart(2, "0")},Kiosk ${i + 1},-1`)
  )
  const rows = dialog.getByRole("checkbox")
  await expect(rows).toHaveCount(100)
  await dialog.getByRole("button", { name: "Show more 1,134 left" }).click()
  await expect(rows).toHaveCount(200)
  await expect(rows.nth(100)).toBeFocused()
  // All of them are added, whether they have been looked at or not.
  await dialog.getByRole("button", { name: "Add 1,234 transactions" }).click()
  await expect(page.getByText("1,742 transactions", { exact: true })).toBeVisible()
})

test("a bank's file that has what was spent as money in can be turned round", async ({ page }) => {
  const dialog = await importFile(page, ["2026-12-08,Somewhere new,41.17"])
  const category = dialog.getByLabel("Category of Somewhere new")
  // On a card it would be a refund.
  await expect(category).toHaveValue("Shopping")
  await dialog.getByLabel("Add them to").selectOption({ label: "Everyday checking" })
  await expect(category).toHaveValue("Income")
  await dialog.getByRole("switch", { name: "Swap money in and out" }).click()
  await expect(category).toHaveValue("Shopping")
  await dialog.getByRole("button", { name: "Add 1 transaction" }).click()
  await expect(page.getByRole("row").filter({ hasText: "Somewhere new" })).toContainText("−$41.17")
})

test("a bill that a bank's file says is paid is paid", async ({ page }) => {
  const dialog = await importFile(page, ["2026-12-08,KESTREL FITNESS 0042,-39.00"])
  await expect(dialog.getByRole("listitem")).not.toContainText("pays")
  await dialog.getByLabel("Add them to").selectOption({ label: "Everyday checking" })
  await expect(dialog.getByRole("listitem")).toContainText("pays Kestrel Fitness, due Dec 7")
  await dialog.getByRole("button", { name: "Add 1 transaction" }).click()
  await page.goto("/")
  await expect(page.getByRole("main")).not.toContainText("Kestrel Fitness could not take its payment")
  // It was set aside already.
  await expect(card(page, /^Left to spend/)).toContainText("$1,816.95")
})

test("someone can say which bill a transaction pays", async ({ page }) => {
  await page.goto("/transactions?q=Brightwater")
  await page.getByRole("button", { name: /^Brightwater/ }).first().click()
  await page.getByRole("button", { name: "Edit" }).click()
  const dialog = page.getByRole("dialog", { name: "Edit transaction" })
  await expect(dialog.getByLabel("Bill it pays")).toHaveValue("power:2026-12")
  await dialog.getByLabel("Bill it pays").selectOption("Kestrel Fitness, due on Dec 7")
  await dialog.getByRole("button", { name: "Save" }).click()
  await page.goto("/")
  await expect(card(page, /needs your attention/i)).toContainText("Brightwater Utilities is overdue")
  await expect(card(page, /needs your attention/i)).not.toContainText("Kestrel Fitness")
  await page.getByRole("button", { name: "Transaction", exact: true }).click()
  const add = page.getByRole("dialog", { name: "Add a transaction" })
  await add.getByLabel("Account").selectOption({ label: "Everyday checking" })
  await add.getByLabel("Amount").fill("96.40")
  await add.getByLabel("Description").fill("Brightwater Utilities")
  await expect(add.getByLabel("Description")).toHaveAccessibleDescription("This pays Brightwater Utilities, due on Dec 3.")
})

test("what one row of a bank's file is said to be, others from the same place are too", async ({ page }) => {
  const dialog = await importFile(page, ["2026-12-08,OLD MILL 0042,-8", "2026-12-06,Harbor Home,-20", "2026-12-05,OLD MILL 0077,-9"])
  const category = (name: string) => dialog.getByLabel(`Category of ${name}`)
  await category("OLD MILL 0077").selectOption("Dining")
  await expect(category("OLD MILL 0042")).toHaveValue("Dining")
  await expect(category("Harbor Home")).toHaveValue("Shopping")
})
