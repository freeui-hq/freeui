import { expect, test, type Page } from "@playwright/test"

// The pieces people take hold of: a sticker, a receipt, a wallet and the sun. Each has to answer a
// drag and the keyboard, and none may make a phone's page wider while it is out of its place.
test.use({ reducedMotion: "no-preference" })

const phone = { width: 360, height: 780 }

async function drag(page: Page, from: { x: number; y: number }, by: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  let widest = 0
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(from.x + (by.x * i) / 12, from.y + (by.y * i) / 12)
    widest = Math.max(widest, await overflow(page))
  }
  return widest
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

test.describe("peel sticker", () => {
  test("lies down again when let go early, and comes off when pulled far enough", async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto("/view/peel-sticker")
    const root = page.locator("[data-slot=peel-sticker]")
    const box = (await root.boundingBox())!
    const corner = { x: box.x + box.width - 10, y: box.y + box.height - 10 }

    // Slowly: a flick would take it off.
    await drag(page, corner, { x: -50, y: -30 })
    await page.waitForTimeout(200)
    await page.mouse.up()
    await page.waitForTimeout(800)
    await expect(root).toHaveAttribute("data-state", "stuck")

    expect(await drag(page, corner, { x: -230, y: -150 })).toBe(0)
    await page.mouse.up()
    await expect(root).toHaveAttribute("data-state", "peeled")
    expect(await overflow(page)).toBe(0)
  })

  test("Enter takes it off, moves focus to what was under it, and it can go back on", async ({ page }) => {
    await page.goto("/view/peel-sticker")
    const content = page.locator("[data-slot=peel-sticker-content]")
    await expect(content).toHaveAttribute("inert", "")
    const corner = page.getByRole("button", { name: "Peel off the old price" })
    await corner.press("Enter")
    await expect(content).toBeFocused()
    await expect(content).not.toHaveAttribute("inert", "")
    await page.getByRole("button", { name: "Stick it back" }).click()
    await expect(corner).toBeVisible()
  })
})

test.describe("receipt printer", () => {
  test("tears once it is pulled far enough, and stays on the page", async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto("/view/receipt-printer")
    const root = page.locator("[data-slot=receipt-printer]")
    await expect(root).toHaveAttribute("data-state", "printed")
    const box = (await page.locator("[data-slot=receipt-printer-paper]").boundingBox())!
    const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 }

    await drag(page, middle, { x: 40, y: 20 })
    await page.mouse.up()
    await expect(root).toHaveAttribute("data-state", "printed")
    await page.waitForTimeout(500)

    expect(await drag(page, middle, { x: 150, y: 10 })).toBe(0)
    await page.mouse.up()
    await expect(root).toHaveAttribute("data-state", "torn")
    await expect(page.getByText("Thank you. Keep this one.")).toBeVisible()
  })

  test("the button tears it from the keyboard and keeps focus on the receipt", async ({ page }) => {
    await page.goto("/view/receipt-printer")
    const button = page.getByRole("button", { name: "Tear off" })
    await expect(button).toBeEnabled()
    await button.press("Enter")
    await expect(page.locator("[data-slot=receipt-printer]")).toHaveAttribute("data-state", "torn")
    await expect(page.locator("[data-slot=receipt-printer-paper]")).toBeFocused()
  })
})

test("wallet stack is a radio group: a click or an arrow key pulls a card to the top", async ({ page }) => {
  await page.goto("/view/wallet-stack")
  const wallet = page.locator("[data-slot=wallet-stack]")
  const before = (await wallet.boundingBox())!
  const top = async (name: string) =>
    (await wallet.locator("label").filter({ hasText: name }).boundingBox())!.y - before.y

  await page.getByText("Travel", { exact: true }).click()
  await expect(page.getByRole("radio", { name: /^Travel/ })).toBeChecked()
  await expect.poll(() => top("Travel")).toBeLessThan(6)

  // Safari does not focus a radio button that is clicked, so go to it the way Tab would.
  await page.getByRole("radio", { name: /^Travel/ }).focus()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("radio", { name: /^Software/ })).toBeChecked()
  await expect.poll(() => top("Software")).toBeLessThan(6)
  await expect.poll(() => top("Travel")).toBeGreaterThan(100)
  // The page under the wallet must not move when a card comes out.
  expect((await wallet.boundingBox())!.height).toBeCloseTo(before.height, 0)
})

test("wallet stack lifts a card under the pointer, and a card that was chosen goes back level", async ({ page }) => {
  await page.goto("/view/wallet-stack")
  const wallet = page.locator("[data-slot=wallet-stack]")
  const frame = (await wallet.boundingBox())!
  const name = (text: string) => wallet.getByText(text, { exact: true })
  const top = async (text: string) =>
    (await wallet.locator("label").filter({ hasText: text }).boundingBox())!.y - frame.y

  const rest = await top("Team")
  await name("Team").hover()
  await expect.poll(async () => rest - (await top("Team"))).toBeGreaterThan(8)
  await page.mouse.move(5, 5)
  await expect.poll(() => top("Team")).toBeCloseTo(rest, 0)

  for (const card of ["Travel", "Petty cash"]) {
    await name(card).click()
    // Once it is out it stays put, 4px inside the frame, even with the pointer still on it.
    await expect.poll(() => top(card)).toBeCloseTo(4, 0)
    await page.mouse.move(5, 5)
  }
  // The pointer left Travel while it was out. Back in the wallet it is as far from one neighbour as the other.
  await expect
    .poll(async () => (await top("Travel")) - (await top("Team")) - ((await top("Software")) - (await top("Travel"))))
    .toBeCloseTo(0, 0)
})

test("wallet stack slides a card out in one go, even if the pointer leaves it on the way", async ({ page }) => {
  await page.goto("/view/wallet-stack")
  const card = page.locator("[data-slot=wallet-stack] label").filter({ hasText: "Petty cash" })
  await card.getByText("Petty cash", { exact: true }).hover()
  await page.waitForTimeout(500)

  // How far it still has to go, frame by frame until it is there: at the top, 4px inside the frame.
  await card.evaluate((label) => {
    const place = label.closest("[data-slot=wallet-stack]")!.getBoundingClientRect().top + 4
    const gaps: number[] = []
    Object.assign(window, { gaps })
    const read = () => {
      gaps.push(label.getBoundingClientRect().top - place)
      if (gaps.at(-1)! > 1) requestAnimationFrame(read)
    }
    read()
  })
  await page.mouse.down()
  await page.mouse.up()
  await page.waitForTimeout(60)
  await page.mouse.move(5, 5)

  const read = () => page.evaluate(() => (window as unknown as { gaps: number[] }).gaps)
  await expect.poll(async () => (await read()).at(-1)).toBeLessThan(1)
  const gaps = await read()
  // Once it is on its way it neither stops nor turns back. It slows down only for the last few pixels.
  const moving = gaps.slice(gaps.findIndex((gap) => gap < gaps[0]! - 5))
  const steps = moving.slice(1).map((gap, i) => moving[i]! - gap).filter((_, i) => moving[i]! > 10)
  expect(steps.length).toBeGreaterThan(2)
  expect(Math.min(...steps)).toBeGreaterThan(1)
})

test("sun slider follows a drag and the keys, and night comes with it", async ({ page }) => {
  await page.goto("/view/sun-slider")
  const root = page.locator("[data-slot=sun-slider]")
  const sun = page.getByRole("slider", { name: "Time of day at the resort" })
  await expect(sun).toHaveAttribute("aria-valuetext", "2:00 PM")
  await expect(root).not.toHaveAttribute("data-night", "")

  const box = (await sun.boundingBox())!
  const frame = (await root.boundingBox())!
  await drag(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, { x: frame.width * 0.35, y: 60 })
  await page.mouse.up()
  await expect(root).toHaveAttribute("data-night", "")
  await expect(sun).toBeFocused()

  await sun.press("Home")
  await expect(sun).toHaveAttribute("aria-valuetext", "6:00 AM")
  await sun.press("ArrowRight")
  await expect(sun).toHaveAttribute("aria-valuetext", "6:15 AM")
  await sun.press("End")
  await expect(sun).toHaveAttribute("aria-valuetext", "12:00 AM")
})
