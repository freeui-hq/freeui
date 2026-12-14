import { readFileSync } from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

// Node formats the numbers and dates in the static HTML, and React formats them again in the browser
// while it hydrates the page. The two know different things about a locale, such as where its currency
// symbol goes, and React throws away HTML that differs from what it renders. So here the browser
// disagrees about every number, date and list, and each preview page must hydrate without an error.
type Item = { name: string; type: string; meta?: { kind?: string } }

const index = JSON.parse(readFileSync(path.resolve("out/r/registry.json"), "utf8")) as { items: Item[] }
const items = index.items.filter(
  (item) => (item.type === "registry:ui" || item.type === "registry:block") && item.meta?.kind !== "icon"
)

/**
 * Runs in the browser before the page does. "$1,234.50" becomes "1’234.50$········", so much longer
 * that fewer labels fit an axis, and lists sort in reverse.
 */
function disagree() {
  const extra = "········"
  const differ = (text: string) => text.replace(/^(\D+)(.+)$/, "$2$1").replaceAll(",", "’") + extra
  const differParts = ([first, ...rest]: object[]) => [...rest, first, { type: "literal", value: extra }]
  const reverse = (order: number) => -order

  function change<Result>(prototype: object, name: string, alter: (result: Result) => unknown) {
    const own = Object.getOwnPropertyDescriptor(prototype, name)!
    Object.defineProperty(
      prototype,
      name,
      // Some are methods, and some are getters of a function bound to the formatter.
      own.get
        ? {
            get(this: unknown) {
              const bound = own.get!.call(this)
              return (...args: unknown[]) => alter(bound(...args))
            },
          }
        : {
            value(this: unknown, ...args: unknown[]) {
              return alter(own.value.apply(this, args))
            },
          },
    )
  }

  for (const { prototype } of [Intl.NumberFormat, Intl.DateTimeFormat, Intl.ListFormat, Intl.RelativeTimeFormat]) {
    change(prototype, "format", differ)
    change(prototype, "formatToParts", differParts)
  }
  change(Number.prototype, "toLocaleString", differ)
  for (const name of ["toLocaleString", "toLocaleDateString", "toLocaleTimeString"]) change(Date.prototype, name, differ)
  change(Intl.Collator.prototype, "compare", reverse)
  change(String.prototype, "localeCompare", reverse)
}

/** Opens a page in the browser that disagrees, and waits until React has taken over its components and controls. */
async function open(page: Page, name: string) {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.addInitScript(disagree)
  await page.goto(`/view/${name}`, { waitUntil: "domcontentloaded" })

  const controls = page.locator("[data-slot], a, button, input, select, textarea, [tabindex]")
  const lifeless = () =>
    controls.evaluateAll((elements) =>
      elements
        .filter((element) => !Object.keys(element).some((key) => key.startsWith("__reactProps$")))
        .map((element) => element.outerHTML.slice(0, 100)),
    )
  await expect(controls).not.toHaveCount(0)
  await expect.poll(lifeless, { message: "React takes these over", intervals: [50], timeout: 15_000 }).toEqual([])
  expect(errors).toEqual([])
}

for (const item of items) {
  test(item.name, async ({ page }) => {
    await open(page, item.name)
  })
}

test("a figure keeps the server's text until it changes", async ({ page }) => {
  await open(page, "pricing-toggle")
  const price = page.locator('[data-slot="number-ticker"]').nth(1)
  await expect(price).toHaveText("$10")
  await page.getByRole("radio", { name: "Monthly" }).click()
  await expect(price).toHaveText(/^12\$·+$/)
})
