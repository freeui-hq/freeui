import type { Locator } from "@playwright/test"

import { expect, test } from "./helpers"

/* What has to be made out, and axe does not look at. */

/** How far something stands out from the card or the dialog it is on, as WCAG counts it: by its fill or its outline, or by its colour. */
const contrast = (part: Locator, by = ["background-color", "border-top-color", "box-shadow"], pseudo?: string) =>
  part.evaluate(
    (element, { by, pseudo }) => {
      const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!
      const luminance = (...layers: string[]) => {
        for (const layer of layers) {
          pen.fillStyle = layer
          pen.fillRect(0, 0, 1, 1)
        }
        const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((value) =>
          value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4
        ) as [number, number, number]
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const card = getComputedStyle(element.closest("section, [role=dialog]")!).backgroundColor
      const style = getComputedStyle(element, pseudo)
      const colours = by.flatMap((property) => /\w+\(.*?\)/.exec(style.getPropertyValue(property)) ?? [])
      return Math.max(
        ...colours.map((colour) => {
          const [dark, light] = [luminance(card), luminance(card, colour)].sort((a, b) => a - b) as [number, number]
          return (light + 0.05) / (dark + 0.05)
        })
      )
    },
    { by, pseudo }
  )

for (const theme of ["light", "dark"] as const) {
  test(`what slides and what is empty can be made out, in the ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" })
    await page.goto("/cards")
    expect(await contrast(page.locator("[data-slot=slider-track]"))).toBeGreaterThan(3)
    expect(await contrast(page.getByRole("switch", { name: "Freeze this card" }))).toBeGreaterThan(3)
    await page.goto("/budgets")
    await page.getByRole("button", { name: "Change limits" }).click()
    const limit = page.getByRole("dialog").getByLabel("Groceries")
    await limit.fill("")
    await expect(limit).toHaveAttribute("placeholder", "None")
    expect(await contrast(limit, ["color"], "::placeholder")).toBeGreaterThan(4.5)
  })
}
