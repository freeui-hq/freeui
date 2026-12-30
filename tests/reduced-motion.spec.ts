import { readFileSync } from "node:fs"
import path from "node:path"

import { expect, test, type Browser } from "@playwright/test"

// The static HTML is rendered before the browser can report a reduced-motion preference, so every
// page starts from its full-motion first frame. With reduced motion on, each preview page must
// still settle where full motion settles: nothing left blurred, moved or faded that full motion
// clears. Neither mode may log an error. Each page is scrolled through first, so content that waits
// to be in view is checked too.
type Item = { name: string; type: string; meta?: { kind?: string } }
type Leftover = { key: string; text: string }

const index = JSON.parse(readFileSync(path.resolve("out/r/registry.json"), "utf8")) as { items: Item[] }
const items = index.items.filter(
  (item) => (item.type === "registry:ui" || item.type === "registry:block") && item.meta?.kind !== "icon"
)

async function settle(browser: Browser, url: string, reducedMotion: "reduce" | "no-preference") {
  const context = await browser.newContext({ reducedMotion, viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.goto(url, { waitUntil: "networkidle" })
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    scrollTo(0, 0)
  })
  await page.waitForTimeout(2500)
  // Motion writes inline styles, so whatever it left behind shows up in style attributes.
  const leftovers = await page.evaluate(() => {
    const pathOf = (el: Element) => {
      const parts: string[] = []
      for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
        parts.unshift(`${node.tagName.toLowerCase()}${Array.from(node.parentElement?.children ?? []).indexOf(node)}`)
      }
      return parts.join(">")
    }
    const found: Leftover[] = []
    for (const el of document.querySelectorAll<HTMLElement>("[style]")) {
      const { filter, transform, opacity } = el.style
      const where = pathOf(el)
      const text = (el.textContent ?? "").trim().slice(0, 32)
      if (/blur\((?!0(px)?\))/.test(filter)) found.push({ key: `${where} blurred`, text })
      const offsets = transform.replace(/none|scale[XY]?\(1\)|rotate[XYZ]?\(0deg\)/g, "").match(/-?\d*\.?\d+/g) ?? []
      if (offsets.some((n) => Number(n) !== 0)) found.push({ key: `${where} moved`, text })
      if (opacity !== "" && Number(opacity) < 1) found.push({ key: `${where} faded`, text })
    }
    return found
  })
  await context.close()
  return { leftovers, errors }
}

for (const item of items) {
  test(item.name, async ({ browser, baseURL }) => {
    const url = `${baseURL}/view/${item.name}`
    // Both only wait for the page to settle, so they wait together.
    const [full, reduced] = await Promise.all([settle(browser, url, "no-preference"), settle(browser, url, "reduce")])
    const settledByFullMotion = new Set(full.leftovers.map((leftover) => leftover.key))

    expect(full.errors).toEqual([])
    expect(reduced.errors).toEqual([])
    expect(
      reduced.leftovers.filter((leftover) => !settledByFullMotion.has(leftover.key)).map((leftover) => `${leftover.key} "${leftover.text}"`),
    ).toEqual([])
  })
}
