import type { Page } from "@playwright/test"

import { APP_NAME } from "@/lib/config"

import { expect, test } from "./helpers"

test("a goal fills up with money no goal has claimed", async ({ page }) => {
  await page.goto("/goals")
  const goal = page.getByRole("listitem").filter({ hasText: "A bike for the commute" }).last()
  await expect(goal).toContainText("$1,150.00")
  await goal.getByRole("button", { name: "Add money" }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("textbox", { name: /amount|add/i }).fill("100")
  await dialog.getByRole("button", { name: /^Add/ }).last().click()
  await expect(goal).toContainText("$1,250.00")
  await page.getByRole("button", { name: "Undo" }).first().click()
  await expect(goal).toContainText("$1,150.00")
})

test("a frozen card stays frozen", async ({ page }) => {
  await page.goto("/cards")
  const freeze = page.getByRole("switch", { name: "Freeze this card" })
  await expect(freeze).not.toBeChecked()
  await freeze.click()
  await expect(freeze).toBeChecked()
  await page.reload()
  await expect(freeze).toBeChecked()
})

test("a card's monthly limit can be set, and taken off again", async ({ page }) => {
  await page.goto("/cards")
  const limit = page.getByRole("slider", { name: "Monthly limit" })
  const card = page.getByRole("region", { name: "Halcyon Credit" })
  await expect(card).toContainText("$3,000")
  await limit.focus()
  await limit.press("ArrowLeft")
  await expect(card).toContainText("$2,900")
  await limit.press("End")
  await expect(card).toContainText("None")
  await page.reload()
  await expect(card).toContainText("None")
})

test("a bill is paid from its page", async ({ page }) => {
  await page.goto("/bills")
  await page.getByRole("button", { name: /^Pay now/ }).first().click()
  await expect(page.getByText("Paid Kestrel Fitness").first()).toBeVisible()
  await page.goto("/")
  await expect(page.getByRole("region", { name: /needs your attention/i })).not.toContainText("Kestrel Fitness")
})

/** Asks the assistant something. Returns the answer, once all of it is there. */
async function ask(page: Page, question: string) {
  const box = page.getByPlaceholder("Ask a question")
  await box.fill(question)
  await box.press("Enter")
  await expect(page.getByRole("main").getByText(question)).toBeVisible()
  // Until then it is the button that stops it.
  await expect(page.getByRole("button", { name: "Send message" })).toBeVisible()
  return page.locator("[data-message]").last()
}

test("the assistant works answers out from the same figures", async ({ page }) => {
  await page.goto("/budgets?month=2026-11")
  const dining = await page.getByRole("button", { name: /^Dining/ }).innerText()
  const [spent] = /\$[\d.,]+(?= of)/.exec(dining) ?? []

  await page.goto("/assistant")
  expect(await (await ask(page, "how much did i spend on dining in november")).innerText()).toContain(
    `You spent ${spent} on dining in November`
  )
  await expect(await ask(page, "what did netflix cost me in november")).toContainText("I could not find “netflix”")
  await expect(await ask(page, "what's the weather like?")).toContainText("I do not know that.")
})

test("signing out leaves nothing of what was asked", async ({ page, isMobile }) => {
  await page.goto("/assistant")
  await expect(await ask(page, "How much is in my savings?")).toContainText("$25,747.66")
  await page.getByPlaceholder("Ask a question").fill("And what do I owe")
  await page.getByRole("button", { name: "Account menu" }).click()
  await page.getByRole("link", { name: "Sign out" }).click()

  await page.getByLabel("Email").fill("nina@example.com")
  await page.getByLabel("Password", { exact: true }).fill("a sample password")
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page).toHaveURL("/")
  // By the menu, as going to its address would load the page anew.
  if (isMobile) await page.getByRole("button", { name: "Menu", exact: true }).click()
  const menu = isMobile ? page.getByRole("dialog", { name: "Menu" }) : page.getByRole("complementary")
  await menu.getByRole("link", { name: `Ask ${APP_NAME}` }).click()
  await expect(page.getByRole("heading", { name: "What would you like to know?" })).toBeVisible()
  await expect(page.locator("[data-message]")).toHaveCount(0)
  await expect(page.getByPlaceholder("Ask a question")).toHaveValue("")
})

test("signing in leads to the overview, and an empty form does not", async ({ page }) => {
  await page.goto("/sign-in")
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page.getByLabel("Email")).toBeFocused()
  await expect(page).toHaveURL("/sign-in")
  await page.getByLabel("Email").fill("amara@example.com")
  await page.getByLabel("Password", { exact: true }).fill("a sample password")
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page).toHaveURL("/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back, Amara")
})

test("what the browser has kept cannot break the app", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "halcyon-data",
      JSON.stringify({
        version: 2,
        whose: "amara.mensah@example.com",
        changes: [
          { id: "1", name: "addTransactions", given: [[{ id: "broken" }]] },
          { id: "2", name: "updateProfile", given: [{ name: "Nina Petrova" }] },
        ],
      })
    )
  )
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back, Nina")
  await page.goto("/transactions")
  await expect(page.getByText("508 transactions", { exact: true })).toBeVisible()
})

test("a form that opens over another of its kind is a new one", async ({ page }) => {
  await page.goto("/bills")
  await page.getByRole("button", { name: "Change Harbor Fiber" }).press("Enter")
  await expect(page.getByRole("dialog").getByLabel("Name")).toHaveValue("Harbor Fiber")
  // Search opens over it.
  await page.keyboard.press("ControlOrMeta+k")
  await page.keyboard.type("add a bill")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog", { name: "Add a bill" }).getByLabel("Name")).toHaveValue("")
})

test("money can go into investments", async ({ page }) => {
  await page.goto("/accounts")
  await page.getByRole("button", { name: "Move money" }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByLabel("To").selectOption({ label: "Brokerage" })
  await dialog.getByLabel("Amount").fill("500")
  await dialog.getByRole("button", { name: "Move $500.00" }).click()
  await expect(dialog).toBeHidden()
  await page.goto("/investments")
  await expect(page.getByRole("main")).toContainText("$43,869.23")
  await page.goto("/accounts")
  await expect(page.getByRole("region", { name: "Net worth" })).toContainText("$77,508.64")
})

test("a browser that cannot keep what is changed says so", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("There is no room.", "QuotaExceededError")
    }
  })
  await page.goto("/cards")
  await page.getByRole("switch", { name: "Freeze this card" }).click()
  await expect(page.getByRole("switch", { name: "Freeze this card" })).toBeChecked()
  await expect(page.getByText("This browser is not keeping your changes").first()).toBeVisible()
})

test("a new name is used everywhere", async ({ page }) => {
  await page.goto("/settings")
  await page.getByLabel("Name", { exact: true }).fill("Nina Petrova")
  await page.getByRole("button", { name: "Save profile" }).click()
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back, Nina")
})

test("a dialog hands focus back to what opened it", async ({ page }) => {
  await page.goto("/")
  const button = page.getByRole("button", { name: "Move money" })
  await button.focus()
  await page.keyboard.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Move money" })
  await expect(dialog.getByLabel("Amount")).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(button).toBeFocused()
})
