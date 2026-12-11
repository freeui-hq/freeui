import type { Page } from "@playwright/test"

import { APP_NAME } from "@/lib/config"

import { expect, PAGES, test } from "./helpers"

/* What only a small screen can get wrong, and a finger find. */

test.skip(({ isMobile }) => !isMobile, "This is about phones.")

test.beforeEach(({ page }) => page.setViewportSize({ width: 360, height: 640 }))

/** The menus in a dialog that have no room for what is chosen in them. */
const cutOff = (page: Page) =>
  page
    .getByRole("dialog")
    .getByRole("combobox")
    .evaluateAll((menus) =>
      (menus as HTMLSelectElement[])
        .filter((menu) => {
          const { font, paddingLeft, paddingRight } = getComputedStyle(menu)
          const pen = document.createElement("canvas").getContext("2d")!
          pen.font = font
          const room = menu.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)
          return pen.measureText(menu.selectedOptions[0]!.text).width > room
        })
        .map((menu) => menu.labels[0]?.textContent)
    )

/** What has less than 44px of its own to press, whichever way, on the page or in what is open over it. */
const cramped = (page: Page) =>
  page.evaluate(() => {
    const FINGER = 44
    const over = [...document.querySelectorAll("dialog:modal, [role=dialog], [data-panel]")].filter((each) => each.checkVisibility())
    const controls = (over.at(-1) ?? document).querySelectorAll<HTMLElement>(
      "a, button, select, textarea, input:not([type=range]), [role=switch], [role=checkbox], [role=gridcell], [data-slot=slider-thumb]"
    )
    return [...controls].flatMap((control) => {
      // Pressing a label presses what it is for.
      const target = control.closest("label") ?? control
      target.scrollIntoView({ block: "center", behavior: "instant" })
      const { left, top, bottom, width, height } = target.getBoundingClientRect()
      if (width < 2 || bottom < 0 || control.matches(":disabled") || !target.checkVisibility({ visibilityProperty: true })) return []
      const [x, y] = [left + width / 2, top + height / 2]
      const reach = (dx: number, dy: number) => {
        let px = 0
        while (px < FINGER && target.contains(document.elementFromPoint(x + dx * (px + 0.5), y + dy * (px + 0.5)))) px++
        return px
      }
      const [wide, high] = [reach(-1, 0) + reach(1, 0), reach(0, -1) + reach(0, 1)]
      return Math.min(wide, high) < FINGER ? [`${control.ariaLabel ?? control.textContent}: ${wide} x ${high}`] : []
    })
  })

/** Words and figures that are too small to read. */
const tiny = (page: Page) =>
  page.evaluate(() => {
    const found = new Set<string>()
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      const text = texts.currentNode.textContent ?? ""
      const element = texts.currentNode.parentElement!
      if (!/[\p{L}\p{N}]/u.test(text) || element.closest("script, style, .sr-only") || !element.checkVisibility()) continue
      if (parseFloat(getComputedStyle(element).fontSize) < 11) found.add(text)
    }
    return [...found]
  })

for (const { path } of PAGES) {
  test(`${path} can be pressed with a finger, and read`, async ({ page }) => {
    // On a large phone some panels lay themselves out as they do on a wide screen.
    for (const width of [360, 440]) {
      await page.setViewportSize({ width, height: 640 })
      await page.goto(path)
      expect(await cramped(page)).toEqual([])
      expect(await tiny(page)).toEqual([])
    }
  })
}

/** What opens over a page, and the button that opens it. */
const OVER: [path: string, ...buttons: (string | RegExp)[]][] = [
  ["/", "Menu", `Search ${APP_NAME}`, /^Notifications/, "Account menu", "Add a transaction"],
  ["/transactions", "Import", /^Juniper Market/],
  ["/accounts", "Add an account", "Move money"],
  ["/budgets", "Change limits", /^Groceries/],
  ["/bills", "Add a bill"],
  ["/goals", "New goal", "Add money to A bike for the commute"],
  ["/settings", "Change password"],
]

for (const [path, ...buttons] of OVER) {
  test(`so can what opens over ${path}`, async ({ page }) => {
    for (const name of buttons) {
      await page.goto(path)
      await page.getByRole("button", { name, exact: true }).first().click()
      await expect(page.locator("dialog:modal, [role=dialog], [data-panel]").last()).toBeVisible()
      // What slides in is still where it came from.
      await page.waitForTimeout(400)
      expect(await cramped(page), String(name)).toEqual([])
      expect(await tiny(page), String(name)).toEqual([])
    }
  })
}

test("a form has room for an account's name", async ({ page }) => {
  const account = { label: "Everyday checking" }
  await page.goto("/bills")
  await page.getByRole("button", { name: "Add a bill" }).click()
  await page.getByLabel("Paid from").selectOption(account)
  expect(await cutOff(page)).toEqual([])
  await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click()
  await page.getByRole("button", { name: "Add a transaction" }).click()
  await page.getByLabel("Account", { exact: true }).selectOption(account)
  expect(await cutOff(page)).toEqual([])
})

test("search closes with a button, where there is no Esc to press", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: `Search ${APP_NAME}` }).click()
  const search = page.getByRole("dialog", { name: `Search ${APP_NAME}` })
  await search.getByRole("button", { name: "Close", exact: true }).click()
  await expect(search).toBeHidden()
})
