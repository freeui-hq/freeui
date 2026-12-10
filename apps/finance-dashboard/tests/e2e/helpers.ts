import { test as base, expect, type Page } from "@playwright/test"

export { expect }

/** Every test fails if the page logged an error on the way, whatever else it checked. */
export const test = base.extend<{ quiet: void }>({
  quiet: [
    async ({ page }, use) => {
      const problems: string[] = []
      page.on("console", (message) => {
        if (message.type() === "error" && !/Failed to load resource/.test(message.text())) problems.push(message.text())
      })
      page.on("pageerror", (error) => problems.push(error.message))
      await use()
      expect(problems, "the console").toEqual([])
    },
    { auto: true },
  ],
})

export const PAGES = [
  { path: "/", title: "Overview", heading: /^Welcome back/ },
  { path: "/assistant", title: "Ask Halcyon", heading: /Ask Halcyon/ },
  { path: "/transactions", title: "Transactions", heading: "Transactions" },
  { path: "/accounts", title: "Accounts", heading: "Accounts" },
  { path: "/accounts/savings", title: "Rainy day savings", heading: "Rainy day savings" },
  { path: "/cards", title: "Cards", heading: "Cards" },
  { path: "/budgets", title: "Budgets", heading: "Budgets" },
  { path: "/bills", title: "Bills", heading: "Bills" },
  { path: "/goals", title: "Goals", heading: "Goals" },
  { path: "/investments", title: "Investments", heading: "Investments" },
  { path: "/investments/kite", title: "Kite Labs", heading: "Kite Labs" },
  { path: "/reports", title: "Reports", heading: "Reports" },
  { path: "/settings", title: "Settings", heading: "Settings" },
  { path: "/sign-in", title: "Sign in", heading: /sign in|welcome/i },
  { path: "/sign-up", title: "Sign up", heading: /sign up|account|start/i },
  { path: "/forgot-password", title: "Forgot password", heading: /password/i },
]

/** How far the page is wider than the window. */
export const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
