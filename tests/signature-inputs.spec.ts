import { expect, test, type Page } from "@playwright/test"

// The second set of pieces people take hold of: a folder, a line to sign on, a wheel and a pile of
// tags. Each has to answer a drag, and none may make a phone's page wider.
test.use({ reducedMotion: "no-preference" })

const phone = { width: 360, height: 780 }

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

async function middle(page: Page, selector: string) {
  const box = (await page.locator(selector).first().boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function drag(page: Page, from: { x: number; y: number }, by: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  for (let i = 1; i <= 12; i++) await page.mouse.move(from.x + (by.x * i) / 12, from.y + (by.y * i) / 12)
}

test.describe("file folder", () => {
  /** What the browser sends while files from the desktop are over the page. */
  const send = (page: Page, type: string, away = 0, names: string[] = ["Plan.pdf"]) =>
    page.locator("[data-slot=file-folder]").evaluate(
      (folder, { type, away, names }) => {
        const dataTransfer = new DataTransfer()
        for (const name of names) dataTransfer.items.add(new File(["x"], name))
        const box = folder.getBoundingClientRect()
        const init = { bubbles: true, cancelable: true, dataTransfer, clientX: box.left + box.width / 2 }
        if (away) document.body.dispatchEvent(new DragEvent(type, { ...init, clientY: box.bottom + away }))
        else folder.dispatchEvent(new DragEvent(type, { ...init, clientY: box.top + box.height / 2 }))
      },
      { type, away, names }
    )

  /** The browser keeps sending dragover while a drag lasts, and the folder closes once that stops. */
  const hover = (page: Page, away: number, state: string) =>
    expect(async () => {
      await send(page, "dragover", away)
      await expect(page.locator("[data-slot=file-folder]")).toHaveAttribute("data-state", state, { timeout: 300 })
    }).toPass({ timeout: 10_000 })

  test("opens as a file comes near, closes when it leaves, and takes what is dropped", async ({ page }) => {
    await page.goto("/view/file-folder")
    const folder = page.locator("[data-slot=file-folder]")
    await expect(folder).toHaveAttribute("data-state", "closed")
    await hover(page, 40, "near")
    // A drag that leaves the window ends without an event.
    await expect(folder).toHaveAttribute("data-state", "closed")
    await hover(page, 0, "open")
    await send(page, "drop", 0, ["Plan.pdf", "Photo.jpg"])
    await expect(folder).toHaveAttribute("data-state", "closed")
    await expect(folder.getByRole("status")).toHaveText("2 in the folder. Last added: Photo.jpg")
  })

  test("is a file input underneath, and takes the same file twice", async ({ page }) => {
    await page.goto("/view/file-folder")
    const input = page.locator("[data-slot=file-folder] input")
    const file = { name: "Lease.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") }
    await input.setInputFiles(file)
    await expect(page.getByRole("status")).toHaveText("1 in the folder. Last added: Lease.pdf")
    await input.setInputFiles(file)
    await expect(page.getByRole("status")).toHaveText("2 in the folder. Last added: Lease.pdf")
  })

  test("the files next to it can be dragged in on a phone", async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto("/view/file-folder")
    const from = await middle(page, "button[aria-label='Put Keys.txt in the folder']")
    const to = await middle(page, "[data-slot=file-folder]")
    await drag(page, from, { x: to.x - from.x, y: to.y - from.y })
    await expect(page.locator("[data-slot=file-folder]")).toHaveAttribute("data-state", "open")
    expect(await overflow(page)).toBe(0)
    await page.mouse.up()
    await expect(page.getByRole("status")).toHaveText("1 in the folder. Last added: Keys.txt")
  })
})

test.describe("signature pad", () => {
  test("draws where the hand goes, plays it back, and undoes a stroke at a time", async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto("/view/signature-pad")
    const accept = page.getByRole("button", { name: "Accept the delivery" })
    await expect(accept).toBeDisabled()
    const pad = (await page.locator("[data-slot=signature-pad] svg").boundingBox())!
    await drag(page, { x: pad.x + 30, y: pad.y + 30 }, { x: 150, y: 50 })
    await page.mouse.up()
    await expect(page.getByRole("img", { name: "Signed, 1 stroke" })).toBeVisible()
    const ink = (await page.locator("[data-stroke]").boundingBox())!
    expect(Math.abs(ink.x - pad.x - 30)).toBeLessThan(6)
    expect(Math.abs(ink.x + ink.width - pad.x - 180)).toBeLessThan(6)

    await drag(page, { x: pad.x + 60, y: pad.y + 80 }, { x: 120, y: -40 })
    await page.mouse.up()
    await expect(page.getByRole("img", { name: "Signed, 2 strokes" })).toBeVisible()
    await expect(accept).toBeEnabled()

    const strokes = () => page.locator("[data-stroke]").evaluateAll((all) => all.map((path) => path.getAttribute("d")))
    const drawn = await strokes()
    await page.getByRole("button", { name: "Replay" }).click()
    await expect(page.getByRole("button", { name: "Replay" })).toBeVisible()
    expect(await strokes()).toEqual(drawn)

    await page.getByRole("button", { name: "Undo" }).click()
    await expect(page.getByRole("img", { name: "Signed, 1 stroke" })).toBeVisible()
    await page.getByRole("button", { name: "Clear" }).click()
    await expect(page.getByRole("img", { name: "Not signed yet" })).toBeVisible()
    await expect(accept).toBeDisabled()
    expect(await overflow(page)).toBe(0)
  })

  test("a typed name signs too, but not one of spaces", async ({ page }) => {
    await page.goto("/view/signature-pad")
    await page.getByRole("button", { name: "Type instead" }).click()
    const field = page.getByRole("textbox", { name: "Type your name" })
    await expect(field).toBeFocused()
    const accept = page.getByRole("button", { name: "Accept the delivery" })
    await field.fill("  ")
    await expect(accept).toBeDisabled()
    await field.fill("Ada Moreno")
    await expect(accept).toBeEnabled()
    await page.getByRole("button", { name: "Draw instead" }).click()
    await expect(accept).toBeDisabled()
  })

  /** A finger that draws for half a second and is never reported to leave, as happens in Safari on iOS. */
  const unended = (
    page: Page,
    from: { x: number; y: number },
    by: { x: number; y: number },
    finger: { isPrimary?: boolean; pointerId?: number } = {}
  ) =>
    page.locator("[data-slot=signature-pad] svg").evaluate(
      async (svg, { from, by, finger }) => {
        // The browser knows of no such finger, so it has nothing to capture.
        svg.setPointerCapture = () => {}
        const send = (type: string, part: number) => {
          const place = { clientX: from.x + by.x * part, clientY: from.y + by.y * part }
          const init = { bubbles: true, isPrimary: true, pointerId: 9, pointerType: "touch", buttons: 1 }
          svg.dispatchEvent(new PointerEvent(type, { ...init, ...place, ...finger }))
        }
        send("pointerdown", 0)
        for (let i = 1; i <= 12; i++) {
          await new Promise((done) => setTimeout(done, 40))
          send("pointermove", i / 12)
        }
      },
      { from, by, finger }
    )

  /** A mouse or a pen, sent to the browser itself: Playwright's own mouse cannot be a pen. */
  async function hand(page: Page, pointerType: "mouse" | "pen") {
    const browser = await page.context().newCDPSession(page)
    const send = (type: "mousePressed" | "mouseMoved" | "mouseReleased", x: number, y: number, down: boolean) => {
      const button = type === "mouseMoved" && !down ? "none" : "left"
      return browser.send("Input.dispatchMouseEvent", { type, x, y, button, buttons: down ? 1 : 0, clickCount: 1, pointerType })
    }
    const hover = (x: number, y: number) => send("mouseMoved", x, y, false)
    const stroke = async (from: { x: number; y: number }, by: { x: number; y: number }) => {
      await hover(from.x, from.y)
      await send("mousePressed", from.x, from.y, true)
      for (let i = 1; i <= 12; i++) await send("mouseMoved", from.x + (by.x * i) / 12, from.y + (by.y * i) / 12, true)
      await send("mouseReleased", from.x + by.x, from.y + by.y, false)
    }
    return { hover, stroke }
  }

  /** Replay starts with the first stroke, draws one after the other with short pauses, and leaves them all whole. */
  async function playsInOrder(page: Page, count: number) {
    const { frames, wait } = await page.getByRole("button", { name: "Replay" }).evaluate(async (button: HTMLElement) => {
      const strokes = [...document.querySelectorAll("[data-stroke]")]
      const ink = () => strokes.map((stroke) => stroke.getAttribute("d"))
      const drawn = ink()
      // For each frame a letter a stroke: w for all of it, p for a part, n for nothing yet.
      const frames: string[] = []
      let wait = 0
      let last = { ink: "", time: performance.now() }
      button.click()
      do {
        const time = await new Promise(requestAnimationFrame)
        const now = ink()
        frames.push(now.map((d, i) => (d === drawn[i] ? "w" : d ? "p" : "n")).join(""))
        if (now.join() === last.ink) continue
        wait = Math.max(wait, time - last.time)
        last = { ink: now.join(), time }
      } while (button.textContent !== "Replay")
      return { frames, wait }
    })
    expect(frames[0]).toBe("p".padEnd(count, "n"))
    expect(frames.filter((frame) => !/^w*p?n*$/.test(frame))).toEqual([])
    expect(frames.at(-1)).toBe("w".repeat(count))
    // A pause is cut to 350ms, and a frame can come late.
    expect(wait).toBeLessThan(600)
  }

  test("keeps a stroke when the browser never says that it ended", async ({ page }) => {
    await page.goto("/view/signature-pad")
    const accept = page.getByRole("button", { name: "Accept the delivery" })
    const pad = (await page.locator("[data-slot=signature-pad] svg").boundingBox())!
    await unended(page, { x: pad.x + 40, y: pad.y + 40 }, { x: 120, y: 60 })
    // A second finger is not a new stroke, so the first goes on.
    await unended(page, { x: pad.x + 380, y: pad.y + 40 }, { x: 40, y: 60 }, { isPrimary: false, pointerId: 10 })
    await expect(accept).toBeDisabled()

    await drag(page, { x: pad.x + 220, y: pad.y + 40 }, { x: 120, y: 60 })
    // onValueChange hears of the first stroke as soon as the second begins.
    await expect(accept).toBeEnabled()
    await page.mouse.up()
    await expect(page.getByRole("img", { name: "Signed, 2 strokes" })).toBeVisible()
    const strokes = page.locator("[data-stroke]")
    for (const [i, x] of [40, 220].entries()) {
      expect(Math.abs((await strokes.nth(i).boundingBox())!.x - pad.x - x)).toBeLessThan(6)
    }

    await playsInOrder(page, 2)

    const [first] = await strokes.evaluateAll((all) => all.map((stroke) => stroke.getAttribute("d")))
    await page.getByRole("button", { name: "Undo" }).click()
    await expect(page.getByRole("img", { name: "Signed, 1 stroke" })).toBeVisible()
    await expect(strokes).toHaveAttribute("d", first!)
    await page.getByRole("button", { name: "Undo" }).click()
    await expect(page.getByRole("img", { name: "Not signed yet" })).toBeVisible()
  })

  for (const kind of ["mouse", "pen"] as const) {
    test(`a ${kind} with nothing down does not draw, even if the page never saw it let go`, async ({ page }) => {
      await page.goto("/view/signature-pad")
      const pad = (await page.locator("[data-slot=signature-pad] svg").boundingBox())!
      const { hover, stroke } = await hand(page, kind)
      // The way a menu or a dialog takes the release for itself.
      await page.evaluate(() =>
        window.addEventListener("pointerup", (event) => event.stopImmediatePropagation(), { capture: true, once: true })
      )
      await stroke({ x: pad.x + 40, y: pad.y + 40 }, { x: 120, y: 60 })
      for (let i = 1; i <= 8; i++) await hover(pad.x + 160 + i * 30, pad.y + 100 - i * 10)
      await stroke({ x: pad.x + 220, y: pad.y + 40 }, { x: 120, y: 60 })
      await expect(page.getByRole("img", { name: "Signed, 2 strokes" })).toBeVisible()
      const first = (await page.locator("[data-stroke]").first().boundingBox())!
      expect(first.x + first.width - pad.x).toBeLessThan(166)
    })
  }

  /**
   * A mouse that goes over a hill in twelve moves, with what the browser says is pressed at each of them. On a Mac
   * that is what is pressed by the time the browser gets to the move, and by then the hand may have let go.
   * Returns the height of the ink: 60, or next to nothing for a straight line from the first point to the last.
   */
  async function hill(page: Page, pressed: number[], merged = false) {
    await page.goto("/view/signature-pad")
    await page.locator("[data-slot=signature-pad] svg").evaluate(
      (svg, { pressed, merged }) => {
        svg.setPointerCapture = () => {}
        const box = svg.getBoundingClientRect()
        const event = (type: string, step: number, buttons: number, coalescedEvents: PointerEvent[] = []) => {
          const place = { clientX: box.x + 40 + step * 10, clientY: box.y + 120 - 60 * Math.sin((step / 12) * Math.PI) }
          const init = { bubbles: true, isPrimary: true, pointerId: 1, pointerType: "mouse", buttons, coalescedEvents }
          return new PointerEvent(type, { ...init, ...place })
        }
        const moves = pressed.map((buttons, i) => event("pointermove", i + 1, buttons))
        svg.dispatchEvent(event("pointerdown", 0, 1))
        for (const move of merged ? [event("pointermove", 12, pressed.at(-1)!, moves)] : moves) svg.dispatchEvent(move)
        svg.dispatchEvent(event("pointerup", 12, 0))
      },
      { pressed, merged }
    )
    await expect(page.getByRole("img", { name: "Signed, 1 stroke" })).toBeVisible()
    return (await page.locator("[data-stroke]").boundingBox())!.height
  }

  test("keeps the end of a line when the page or the browser is busy as the hand lets go", async ({ page }) => {
    // Safari gives a busy page all that it missed as one move, which says what is pressed at the last of them.
    expect(await hill(page, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0], true)).toBeGreaterThan(50)
    expect(await hill(page, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])).toBeGreaterThan(50)
  })

  test("does not draw where a mouse went between a release that a menu took and the next press", async ({ page }) => {
    // Safari on a Mac reports that press as one more move.
    expect(await hill(page, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1])).toBeLessThan(20)
  })

  test("a hand that rests on the pad leaves no mark when a pen signs", async ({ page }) => {
    await page.goto("/view/signature-pad")
    const pad = (await page.locator("[data-slot=signature-pad] svg").boundingBox())!
    const { stroke } = await hand(page, "pen")
    for (const x of [40, 220]) {
      // It comes down before the pen, and is still there while the pen draws.
      await unended(page, { x: pad.x + x + 90, y: pad.y + 150 }, { x: 4, y: 2 })
      await stroke({ x: pad.x + x, y: pad.y + 40 }, { x: 120, y: 60 })
    }
    await expect(page.getByRole("img", { name: "Signed, 2 strokes" })).toBeVisible()
  })

  test("Replay keeps the order when a stroke in the middle never ended, and when one was undone", async ({ page }) => {
    await page.goto("/view/signature-pad")
    const pad = (await page.locator("[data-slot=signature-pad] svg").boundingBox())!
    const signed = (name: string) => expect(page.getByRole("img", { name })).toBeVisible()
    const whole = async (x: number) => {
      await drag(page, { x: pad.x + x, y: pad.y + 40 }, { x: 90, y: 60 })
      await page.mouse.up()
    }
    const open = (x: number) => unended(page, { x: pad.x + x, y: pad.y + 40 }, { x: 90, y: 60 })

    await whole(30)
    await page.waitForTimeout(1000)
    await open(150)
    await whole(270)
    await signed("Signed, 3 strokes")
    await playsInOrder(page, 3)

    await page.getByRole("button", { name: "Clear" }).click()
    await whole(30)
    await page.waitForTimeout(1000)
    await open(150)
    // Undo takes the one without an end, then a whole one. The next stroke must not wait for what is gone.
    for (let undone = 0; undone < 2; undone++) {
      await page.getByRole("button", { name: "Undo" }).click()
      await whole(270)
      await signed("Signed, 2 strokes")
      await playsInOrder(page, 2)
    }
  })

  test("a stroke that never ended goes with Undo, Clear and Type instead, and stays gone", async ({ page }) => {
    await page.goto("/view/signature-pad")
    const svg = page.locator("[data-slot=signature-pad] svg")
    const pad = (await svg.boundingBox())!
    /** Every line on the pad, with the one still being drawn. */
    const ink = () => svg.locator("path").evaluateAll((all) => all.map((path) => path.getAttribute("d")).filter(Boolean))
    const press = (name: string) => page.getByRole("button", { name }).click()
    const signed = (name: string) => expect(page.getByRole("img", { name })).toBeVisible()
    const whole = async () => {
      await drag(page, { x: pad.x + 40, y: pad.y + 40 }, { x: 120, y: 60 })
      await page.mouse.up()
      await signed("Signed, 1 stroke")
    }
    const open = () => unended(page, { x: pad.x + 220, y: pad.y + 40 }, { x: 120, y: 60 })

    await whole()
    const first = await ink()
    await open()
    expect(await ink()).toHaveLength(2)
    // It was drawn last, so it goes first.
    await press("Undo")
    await signed("Signed, 1 stroke")
    expect(await ink()).toEqual(first)

    await open()
    await press("Clear")
    await signed("Not signed yet")
    expect(await ink()).toEqual([])
    await whole()

    await open()
    await press("Type instead")
    await press("Draw instead")
    await signed("Not signed yet")
    expect(await ink()).toEqual([])
    await whole()
  })
})

test.describe("wheel picker", () => {
  test("a drag, a press and the mouse wheel each stop on a row", async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto("/view/wheel-picker")
    const hour = page.getByRole("spinbutton", { name: "Hour" })
    await expect(hour).toHaveAttribute("aria-valuetext", "14")
    const at = await middle(page, "[data-slot=wheel-picker][aria-label=Hour]")

    // Held still at the end, so it is not a flick: 80px is two rows.
    await drag(page, at, { x: 0, y: -80 })
    await page.waitForTimeout(200)
    await page.mouse.up()
    await expect(hour).toHaveAttribute("aria-valuetext", "16")
    await expect(page.getByText("Thu 7 May, 16:30")).toBeVisible()

    await page.mouse.click(at.x, at.y - 40)
    await expect(hour).toHaveAttribute("aria-valuetext", "15")
    await page.mouse.wheel(0, 80)
    await expect(hour).toHaveAttribute("aria-valuetext", "17")
    expect(await overflow(page)).toBe(0)
  })

  test("a flick runs on past where the hand let go, and stops at the last row", async ({ page }) => {
    await page.goto("/view/wheel-picker")
    const minute = page.getByRole("spinbutton", { name: "Minute" })
    await minute.press("Home")
    await expect(minute).toHaveAttribute("aria-valuetext", "00")
    await page.waitForTimeout(800)
    // Sent from inside the page, a move a frame: from here the release comes late, and a hand that
    // has stopped before it lets go is not a flick.
    await minute.evaluate(async (wheel) => {
      wheel.setPointerCapture = () => {}
      const send = (type: string, clientY: number) =>
        wheel.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, clientY }))
      send("pointerdown", 400)
      for (let i = 1; i <= 6; i++) {
        await new Promise(requestAnimationFrame)
        send("pointermove", 400 - i * 15)
      }
      send("pointerup", 310)
    })
    await expect.poll(async () => Number(await minute.getAttribute("aria-valuenow"))).toBeGreaterThan(3)
    await minute.press("End")
    await minute.press("ArrowDown")
    await expect(minute).toHaveAttribute("aria-valuetext", "55")
  })

  test("keys pressed quickly add up, and stop at either end", async ({ page }) => {
    await page.goto("/view/wheel-picker")
    const day = page.getByRole("spinbutton", { name: "Day" })
    await day.press("ArrowUp")
    await day.press("ArrowUp")
    await expect(day).toHaveAttribute("aria-valuetext", "Tue 5 May")
    await day.press("PageDown")
    await expect(day).toHaveAttribute("aria-valuetext", "Sun 10 May")
    await day.press("PageUp")
    await day.press("PageUp")
    await expect(day).toHaveAttribute("aria-valuetext", "Mon 4 May")
  })
})

test.describe("tag pile", () => {
  /** Each tag's place in the box, and how it is turned. */
  const tags = (page: Page) =>
    page.locator("[data-slot=tag-pile]").evaluate((pile) => {
      const box = pile.getBoundingClientRect()
      return [...pile.children].map((tag) => {
        const place = tag.getBoundingClientRect()
        const { a } = new DOMMatrix(getComputedStyle(tag).transform)
        return { left: place.left - box.left, right: box.right - place.right, top: place.top - box.top, bottom: box.bottom - place.bottom, upright: a }
      })
    })

  async function rest(page: Page) {
    let before = ""
    await expect
      .poll(async () => {
        const now = JSON.stringify(await tags(page))
        const same = now === before
        before = now
        return same
      }, { intervals: [400], timeout: 20_000 })
      .toBe(true)
  }

  test("falls, comes to rest inside its box, and can be thrown", async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto("/view/tag-pile")
    const root = page.locator("[data-slot=tag-pile]")
    await expect(root.locator("li").first()).toHaveCSS("position", "absolute")
    await page.waitForTimeout(1200)
    await rest(page)

    const settled = await tags(page)
    // A tag is a pill, so the corners of its box may reach a little past its round ends.
    const inside = (all: typeof settled) => all.every((tag) => Math.min(tag.left, tag.right, tag.top, tag.bottom) > -12)
    expect(inside(settled)).toBe(true)
    expect(Math.min(...settled.map((tag) => tag.bottom))).toBeLessThan(6)
    // No words upside down.
    expect(settled.every((tag) => tag.upright > -0.25)).toBe(true)

    const top = settled.indexOf(settled.reduce((a, b) => (b.top < a.top ? b : a)))
    const box = (await root.locator("li").nth(top).boundingBox())!
    await drag(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, { x: 40, y: -120 })
    await page.mouse.up()
    await rest(page)
    const thrown = await tags(page)
    expect(thrown).not.toEqual(settled)
    expect(inside(thrown)).toBe(true)
    expect(await overflow(page)).toBe(0)
  })

  test("stays in tidy rows with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/view/tag-pile")
    await page.waitForTimeout(1500)
    const first = page.locator("[data-slot=tag-pile] li").first()
    await expect(first).toHaveCSS("transform", "none")
    await expect(first).toHaveCSS("position", "static")
    await expect(page.getByRole("listitem")).toHaveCount(12)
  })
})
