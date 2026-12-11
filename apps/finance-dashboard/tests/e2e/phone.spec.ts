import type { Page } from "@playwright/test"

import { expect, test } from "./helpers"

/* What only a small screen can get wrong. */

test.skip(({ isMobile }) => !isMobile, "This is about phones.")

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

test("a form has room for an account's name", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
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
