import { readFileSync } from "node:fs"
import path from "node:path"

import { expect, test } from "@playwright/test"

// The small things that make a page look unfinished, measured on every preview page at desktop and
// phone width: lines that should meet and do not, cards in one column whose content starts at
// slightly different places, and a corner rounder than the corner it sits in. Each is a pixel or
// a few, too little for the screenshots to catch.
type Item = { name: string; type: string; meta?: { kind?: string } }

const index = JSON.parse(readFileSync(path.resolve("out/r/registry.json"), "utf8")) as { items: Item[] }
const items = index.items.filter(
  (item) => (item.type === "registry:ui" || item.type === "registry:block") && item.meta?.kind !== "icon"
)

/** Runs in the page, so it can use nothing from this file. */
function findSlips() {
  const px = (value: string) => parseFloat(value) || 0
  const visible = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  // A tilted or scaled box has no straight edges to compare.
  const turned = (el: Element) => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      const { transform, rotate, scale } = getComputedStyle(node)
      if (transform !== "none" && !transform.startsWith("matrix(1, 0, 0, 1,")) return true
      if (rotate !== "none" || (scale !== "none" && scale !== "1")) return true
    }
    return false
  }
  const nameOf = (el: Element) => {
    const slot = el.closest<HTMLElement>("[data-slot]")?.dataset.slot
    return `<${el.tagName.toLowerCase()} class="${(el.getAttribute("class") ?? "").slice(0, 60)}">${slot ? ` in ${slot}` : ""}`
  }

  // The first few screens hold every kind of section; long pages repeat them.
  const boxes = [...document.querySelectorAll<HTMLElement>("body *")]
    .filter((el) => el instanceof HTMLElement)
    .map((el) => ({ el, box: el.getBoundingClientRect(), style: getComputedStyle(el) }))
    .filter(({ box }) => box.width > 8 && box.height > 0 && box.top < innerHeight * 3)
  const slips = new Set<string>()

  // Two lines side by side, at almost the same height.
  const lines = boxes.flatMap(({ el, box, style }) => {
    if (box.width < 60 || px(style.borderTopLeftRadius) > 0) return []
    const at = (y: number) => ({ el, y, left: box.left, right: box.right })
    return [
      ...(px(style.borderBottomWidth) ? [at(box.bottom)] : []),
      ...(px(style.borderTopWidth) ? [at(box.top + px(style.borderTopWidth))] : []),
    ]
  })
  for (const a of lines) {
    for (const b of lines) {
      const gap = b.left - a.right
      const off = Math.abs(a.y - b.y)
      if (a.el === b.el || gap < -1 || gap > 3 || off < 0.5 || off > 4) continue
      if (visible(a.el) && visible(b.el)) {
        slips.add(`Lines that meet are ${off.toFixed(1)}px apart: ${nameOf(a.el)} and ${nameOf(b.el)}`)
      }
    }
  }

  // Cards stacked in one column, whose text starts almost, but not quite, at the same place.
  // A label pinned over a picture is not part of the column.
  const pinned = (el: Element, card: Element) => {
    for (let node: Element | null = el; node && node !== card; node = node.parentElement) {
      if (getComputedStyle(node).position === "absolute") return true
    }
    return false
  }
  const textInset = (card: Element, left: number) => {
    const texts = document.createTreeWalker(card, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    let inset = Infinity
    while (texts.nextNode()) {
      const node = texts.currentNode as Text
      const holder = node.parentElement
      if (!node.data.trim() || !holder || getComputedStyle(holder).textAlign === "center" || pinned(holder, card)) continue
      range.selectNodeContents(node)
      const box = range.getBoundingClientRect()
      if (box.width >= 4 && box.height >= 4 && box.left >= left) inset = Math.min(inset, box.left - left)
    }
    return inset
  }
  const cards = boxes
    .filter(
      ({ el, box, style }) =>
        px(style.borderTopWidth) > 0 &&
        px(style.borderLeftWidth) > 0 &&
        px(style.borderTopLeftRadius) >= 8 &&
        box.width > 160 &&
        box.height > 60 &&
        visible(el) &&
        !turned(el)
    )
    .map((card) => ({ ...card, inset: textInset(card.el, card.box.left) }))
  for (const above of cards) {
    for (const below of cards) {
      const gap = below.box.top - above.box.bottom
      if (gap < 0 || gap > 48) continue
      if (Math.abs(above.box.left - below.box.left) > 1 || Math.abs(above.box.right - below.box.right) > 1) continue
      const off = Math.abs(above.inset - below.inset)
      // More than this is a column of its own, such as text beside an icon.
      if (off > 1.5 && off < 7) {
        slips.add(`Text in stacked cards starts ${off.toFixed(1)}px apart: ${nameOf(above.el)} and ${nameOf(below.el)}`)
      }
    }
  }

  // A box tucked into the corner of another. Pills and circles are a shape of their own.
  const painted = (style: CSSStyleDeclaration) =>
    px(style.borderTopWidth) > 0 || style.backgroundColor !== "rgba(0, 0, 0, 0)" || style.backgroundImage !== "none"
  const corner = (el: Element) => {
    const box = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    const radius = px(style.borderTopLeftRadius)
    const pill = radius >= Math.min(box.width, box.height) / 2 - 0.5
    return { box, radius, pill, shows: radius > 0 && painted(style) }
  }
  for (const { el } of boxes) {
    const inner = corner(el)
    if (!inner.shows || inner.pill || inner.box.width < 24 || inner.box.height < 16) continue
    let parent = el.parentElement
    while (parent && parent !== document.body && !corner(parent).shows) parent = parent.parentElement
    if (!parent || parent === document.body) continue
    const outer = corner(parent)
    const dx = inner.box.left - outer.box.left
    const dy = inner.box.top - outer.box.top
    if (outer.pill || dx < 1.5 || dy < 1.5 || dx > outer.radius + 2 || dy > outer.radius + 2) continue
    if (inner.radius > outer.radius + 0.5 && visible(el) && !turned(el)) {
      slips.add(`A ${inner.radius}px corner sits in a ${outer.radius}px one: ${nameOf(el)} in ${nameOf(parent)}`)
    }
  }
  return [...slips]
}

for (const item of items) {
  test(`${item.name}: lines meet, cards line up, corners nest`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(`/view/${item.name}`, { waitUntil: "load" })
    await page.evaluate(() => document.fonts.ready)
    // Polled, so a page still settling after the resize gets a moment to land.
    await expect.poll(() => page.evaluate(findSlips), { message: "at 1280px", timeout: 8000 }).toEqual([])
    await page.setViewportSize({ width: 390, height: 844 })
    await expect.poll(() => page.evaluate(findSlips), { message: "at 390px", timeout: 8000 }).toEqual([])
  })
}

test("the check finds each kind of slip, and passes what is right", async ({ page }) => {
  const card = (inset: number) =>
    `<div style="border:1px solid;border-radius:16px;padding:20px ${inset}px;width:300px;height:80px">A card with some text in it</div>`
  const corner = (radius: number) =>
    `<div style="border:1px solid;border-radius:16px;padding:8px;width:300px"><div style="border:1px solid;border-radius:${radius}px;height:80px"></div></div>`
  const bars = (second: number) =>
    `<div style="display:flex;align-items:start"><div style="width:200px;height:56px;border-bottom:1px solid"></div><div style="width:400px;height:${second}px;border-bottom:1px solid"></div></div>`
  const slips = async (html: string) => {
    await page.setContent(`<!doctype html><style>* { box-sizing: border-box }</style><body>${html}</body>`)
    return page.evaluate(findSlips)
  }

  expect(await slips(card(20) + card(20) + corner(8) + bars(56))).toEqual([])
  expect(await slips(card(20) + card(24))).toEqual([expect.stringContaining("stacked cards starts 4.0px apart")])
  expect(await slips(corner(24))).toEqual([expect.stringContaining("24px corner sits in a 16px one")])
  expect(await slips(bars(57))).toEqual([expect.stringContaining("1.0px apart")])
})
