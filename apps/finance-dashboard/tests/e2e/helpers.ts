import { test as base, expect, type Page } from "@playwright/test"

import { APP_NAME } from "@/lib/config"

export { expect }

/** Waits until React has taken the page over, down to the last control, so that what a test types and presses is heard. */
export const ready = (page: Page) =>
  page.waitForFunction(() => {
    const parts = document.querySelectorAll("main, main :is(a, button, input, select, textarea)")
    return parts.length > 0 && [...parts].every((part) => Object.keys(part).some((key) => key.startsWith("__reactProps$")))
  })

/** Safari logs a request it gave up on, such as a page being fetched ahead when another was opened. */
const HARMLESS = /Failed to load resource|due to access control checks/

/** Every test fails if the page logged an error on the way, whatever else it checked. */
export const test = base.extend<{ quiet: void }>({
  page: async ({ page }, provide) => {
    const goto = page.goto.bind(page)
    const reload = page.reload.bind(page)
    page.goto = async (...args) => {
      const response = await goto(...args)
      await ready(page)
      return response
    }
    page.reload = async (...args) => {
      const response = await reload(...args)
      await ready(page)
      return response
    }
    await provide(page)
  },
  quiet: [
    async ({ page }, provide) => {
      const problems: string[] = []
      page.on("console", (message) => {
        if (message.type() === "error" && !HARMLESS.test(message.text())) problems.push(message.text())
      })
      page.on("pageerror", (error) => {
        if (!HARMLESS.test(error.message)) problems.push(error.message)
      })
      await provide()
      expect(problems, "the console").toEqual([])
    },
    { auto: true },
  ],
})

export const PAGES = [
  { path: "/", title: "Overview", heading: /^Welcome back/ },
  { path: "/assistant", title: `Ask ${APP_NAME}`, heading: `Ask ${APP_NAME}` },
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
