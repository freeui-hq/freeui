import { expect, test } from "@playwright/test"

import { showcasePhotos, showcasePieces, showcaseTemplates } from "../components/site/home/showcase"

// The home page lets people play with the library before they scroll. These check that it answers,
// that everything on it leads somewhere, and that it stays a page of pictures, not of six live sites.
const piece = "[data-home-piece]"

test("every piece shows, and links to a page that exists", async ({ page, request }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  const tabs = page.getByRole("group", { name: "Kinds of piece" })
  for (const { label, columns } of showcasePieces) {
    const names = columns.flat()
    await tabs.getByRole("button", { name: label }).click()
    await expect(page.locator(piece)).toHaveCount(names.length)
    for (const [index, name] of names.entries()) {
      const tile = page.locator(piece).nth(index)
      await expect.poll(() => tile.locator("> div").first().evaluate((stage) => stage.firstElementChild?.getBoundingClientRect().height ?? 0), name).toBeGreaterThan(20)
      const link = tile.getByRole("link", { name: /^Get the code for/ })
      await expect(link).toHaveAttribute("href", new RegExp(`/${name}$`))
      const href = (await link.getAttribute("href"))!
      expect((await request.get(href)).status(), href).toBe(200)
    }
  }
  for (const { set } of showcasePhotos) await expect(page.locator(`main a[href="/scenes/${set}"] img`)).toHaveCount(1)
  expect(errors).toEqual([])
})

test("the pieces answer: approval and the code field", async ({ page }) => {
  await page.goto("/")
  const approved = page.locator(piece).first().getByText("Approved").first()
  // A click before the page is awake does nothing, so click until it answers.
  await expect(async () => {
    if (!(await approved.isVisible())) await page.locator(piece).getByRole("button", { name: "Approve" }).click({ timeout: 1000 })
    await expect(approved).toBeVisible({ timeout: 2000 })
  }).toPass()

  await page.getByRole("group", { name: "Kinds of piece" }).getByRole("button", { name: "Inputs" }).click()
  await page.locator(piece).first().locator("input").first().click()
  await page.keyboard.type("123456")
  await expect(page.locator(piece).getByText("Code accepted. You are signed in.")).toBeVisible()
})

test("the template stage switches, with its command, and loads one picture per theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  const fetched = new Set<string>()
  page.on("request", (request) => fetched.add(new URL(request.url()).pathname))
  await page.goto("/")
  await expect(page.locator("iframe")).toHaveCount(0)

  const tabs = page.getByRole("group", { name: "Templates" }).getByRole("button")
  await expect(tabs).toHaveCount(showcaseTemplates.length)
  for (const [index, name] of showcaseTemplates.entries()) {
    await tabs.nth(index).click()
    const picture = page.locator(`main a[href="/templates/${name}"] img:visible`)
    await picture.scrollIntoViewIfNeeded()
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth), name).toBeGreaterThan(0)
    await expect(page.getByText(`/r/${name}.json`)).toBeVisible()
  }
  expect([...fetched].filter((path) => path.startsWith("/images/templates/") && path.includes("-dark"))).toEqual([])
})

test("the four ways in each show their own text to copy", async ({ page }) => {
  await page.goto("/")
  const ways = page.getByRole("group", { name: "Ways to install" }).getByRole("button")
  await expect(ways).toHaveCount(4)
  for (const [index, text] of ["pricing-toggle.json", "mcp init", "# FreeUI", "Build this site with FreeUI"].entries()) {
    await ways.nth(index).click()
    await expect(page.locator("main .shiki").filter({ hasText: text })).toBeVisible()
  }
})

test("the price reads $0 before anything is peeled, and the sticker comes off and goes back on", async ({ page }) => {
  await page.goto("/")
  const price = page.locator("section", { has: page.getByRole("heading", { name: "Pay never" }) })
  await expect(price.getByText("$0", { exact: true })).toBeVisible()
  expect(await price.innerText()).not.toMatch(/\$[1-9]/)

  const back = page.getByRole("button", { name: "Stick it back" })
  await expect(back).toHaveAttribute("tabindex", "-1")
  // A key pressed before the page is awake does nothing, so press until it answers.
  await expect(async () => {
    await page.getByRole("button", { name: "Peel off the question about a Pro plan" }).press("Enter", { timeout: 500 })
    await expect(back).toHaveAttribute("tabindex", "0", { timeout: 1000 })
  }).toPass()
  await back.click()
  await expect(back).toHaveAttribute("tabindex", "-1")
})

test("what runs off the page or lies in the fade takes no focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  const stray = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[inert] :is(a,button,input,[tabindex])")].filter((element) => {
      element.focus()
      return document.activeElement === element
    }).length
  )
  expect(stray).toBe(0)
  expect(await page.locator("[inert]").count()).toBeGreaterThan(2)
})
