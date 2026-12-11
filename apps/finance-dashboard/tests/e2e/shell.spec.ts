import { APP_NAME } from "@/lib/config"

import { expect, test } from "./helpers"

test("search finds a page, the money and a thing to do", async ({ page }) => {
  await page.goto("/")
  for (const [words, check] of [
    ["budg", () => expect(page).toHaveURL("/budgets")],
    ["rainy", () => expect(page).toHaveURL("/accounts/savings")],
    ["juniper", () => expect(page).toHaveURL("/transactions?name=Juniper+Market")],
    ["eating", () => expect(page).toHaveURL("/transactions?category=Dining")],
    ["rent", () => expect(page).toHaveURL("/bills?month=2027-01&day=01")],
    ["lisbon", () => expect(page).toHaveURL("/goals#lisbon")],
    // The page comes before the category of the same name.
    ["bills", () => expect(page).toHaveURL("/bills")],
    ["move money", () => expect(page.getByRole("dialog", { name: "Move money" })).toBeVisible()],
  ] as const) {
    await page.keyboard.press("ControlOrMeta+k")
    await page.getByRole("dialog", { name: `Search ${APP_NAME}` }).getByRole("combobox").fill(words)
    await page.keyboard.press("Enter")
    await check()
  }
})

test("search puts what starts with the words before what has them inside", async ({ page }) => {
  await page.goto("/")
  await page.keyboard.press("ControlOrMeta+k")
  await page.getByRole("dialog", { name: `Search ${APP_NAME}` }).getByRole("combobox").fill("car")
  const found = page.getByRole("option")
  await expect(found.first()).toHaveText("Cards")
  // Which some call healthcare.
  await expect(found.last()).toHaveText("Health")
})

test("the menu reaches every page without loading it anew", async ({ page, isMobile }) => {
  await page.goto("/")
  await page.evaluate(() => Object.assign(window, { kept: true }))
  for (const name of ["Transactions", "Accounts", "Cards", "Budgets", "Bills", "Goals", "Investments", "Reports", "Settings", "Overview"]) {
    if (isMobile) await page.getByRole("button", { name: "Menu", exact: true }).click()
    const menu = isMobile ? page.getByRole("dialog", { name: "Menu" }) : page.getByRole("complementary")
    await menu.getByRole("link", { name: new RegExp(`^${name}`) }).click()
    await expect(page).toHaveTitle(`${name} · ${APP_NAME}`)
    expect(await page.evaluate(() => "kept" in window)).toBe(true)
  }
  await page.goBack()
  await expect(page).toHaveTitle(`Settings · ${APP_NAME}`)
})

test("amounts can be hidden, and stay hidden", async ({ page }) => {
  await page.goto("/")
  const figure = page.getByRole("region", { name: /^Net worth/ }).locator('[data-slot="number-ticker"]')
  await expect(figure).toHaveCSS("filter", "none")
  await page.getByRole("button", { name: "Hide amounts" }).click()
  await expect(figure).toHaveCSS("filter", /blur/)
  await page.reload()
  await expect(figure).toHaveCSS("filter", /blur/)
  await page.getByRole("button", { name: "Show amounts" }).click()
  await expect(figure).toHaveCSS("filter", "none")
})

test("the theme follows the system until one is chosen", async ({ page, isMobile }) => {
  test.skip(isMobile, "On a phone the switch is in Settings.")
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/")
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.getByRole("button", { name: "Switch to light" }).click()
  await expect(page.locator("html")).not.toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator("html")).not.toHaveClass(/dark/)
})

test("notifications are new until the list has been looked at", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: /^Notifications, \d unread/ }).click()
  await expect(page.getByRole("list", { name: "Notifications" })).toContainText("Kestrel Fitness could not take its payment")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible()
})
