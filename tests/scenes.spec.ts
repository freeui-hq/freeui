import { expect, test } from "@playwright/test"

import { openingFor } from "@/lib/scenes/looks"
import { photoSets } from "@/registry/photos"

// Scenes stands apart from the library: its code must run anywhere, so these check what the
// exported code does on a blank page, not how the builder draws it.

test("a set's page opens the builder on that set", async ({ page }) => {
  await page.goto("/scenes/night-city")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Night city")
  await page.getByRole("link", { name: "Open in Hero Builder" }).click()
  await expect(page).toHaveURL(/hero-builder\?set=night-city/)
  const preview = page.frameLocator('iframe[title="Hero preview"]')
  await expect(preview.getByRole("heading", { level: 1 })).toHaveText("The city after the last train")
})

test("the HTML export is a page that works on its own", async ({ page, context }) => {
  await page.goto("/scenes/hero-builder?set=pine-cabins")
  await page.getByRole("textbox", { name: "Title" }).fill("A <quiet> week & a lake")
  const code = await page.locator("pre code").first().textContent()
  expect(code).toContain("<!doctype html>")

  const blank = await context.newPage()
  await blank.route(/fonts\.googleapis\.com|freeui\.dev/, (route) => route.fulfill({ status: 200, body: "" }))
  await blank.setContent(code!)
  // Typed text stays text, and the font import still leads the stylesheet, where browsers honour it.
  await expect(blank.getByRole("heading", { level: 1 })).toHaveText("A <quiet> week & a lake")
  const first = await blank.evaluate(() => document.styleSheets[0]!.cssRules[0]!.constructor.name)
  expect(first).toBe("CSSImportRule")
  const font = await blank.getByRole("heading", { level: 1 }).evaluate((h) => getComputedStyle(h).fontFamily)
  expect(font).toContain("Fraunces")
  // Photos point at the full address, so the file works from anywhere.
  await expect(blank.locator("img")).toHaveAttribute("src", /^https:\/\/freeui\.dev\/images\/scenes\/pine-cabins\//)
})

test("React, Vue and Svelte exports carry the same hero", async ({ page }) => {
  await page.goto("/scenes/hero-builder?set=glass-forms")
  for (const [format, marker] of [
    ["React", 'className="scene-hero'],
    ["Vue", "<template>"],
    ["Svelte", "<svelte:head>"],
  ] as const) {
    await page.getByRole("button", { name: format, exact: true }).click()
    const code = (await page.locator("pre code").allTextContents()).join("\n")
    expect(code).toContain(marker)
    expect(code).toContain("Your ledger, finally clear")
  }
})

test("a copied link opens the same hero", async ({ page }) => {
  await page.goto("/scenes/hero-builder?set=upland")
  await page.getByRole("textbox", { name: "Title" }).fill("Shared hills")
  await page.getByRole("button", { name: "Card", exact: true }).click()
  await expect(page).toHaveURL(/#h=/)
  const url = page.url()
  await page.goto("about:blank")
  await page.goto(url)
  const preview = page.frameLocator('iframe[title="Hero preview"]')
  await expect(preview.getByRole("heading", { level: 1 })).toHaveText("Shared hills")
  await expect(preview.locator(".scene-hero--card")).toHaveCount(1)
})

test("every set opens the builder on its own photo", () => {
  for (const set of photoSets) {
    const hero = openingFor(set.id)
    expect(hero.set, set.id).toBe(set.id)
    expect(hero.photo.src, set.id).toContain(`/${set.id}/`)
    // The opening photo must be one that can fill a first screen.
    expect(hero.photo.src, set.id).toMatch(new RegExp(`/(${set.photos.filter((p) => p.aspect === "21:9" || p.aspect === "16:9").map((p) => p.id).join("|")})\\.webp$`))
    expect(hero.photo.portrait, set.id).toBeTruthy()
  }
})
