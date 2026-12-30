// Smoke test for the static export in out/, in real browser engines.
//
//   pnpm build && pnpm smoke                # WebKit and Firefox (the default)
//   pnpm smoke chromium,webkit,firefox      # pick engines
//
// Serves out/ with scripts/serve-out.mjs, the way Cloudflare does, loads key pages at desktop and phone widths, and fails on console errors, page errors,
// failed requests or horizontal overflow. Also checks a few things that differ between
// engines: the spotlight ring mask, the number ticker and the aurora colours.
// Screenshots go to smoke-shots/ for review.
import { access, mkdir, readFile, readdir } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { chromium, firefox, webkit } from "playwright"

import { serveOut } from "./serve-out.mjs"

const OUT = path.resolve("out")
const SHOTS = path.resolve("smoke-shots")
const ENGINES = { chromium, webkit, firefox }
const engines = (process.argv[2] ?? "webkit,firefox").split(",")

// Every component, block and template is loaded on its own preview page, so new ones are covered
// without editing this list.
const registryIndex = JSON.parse(await readFile(path.join(OUT, "r", "registry.json"), "utf8"))
const fullPageItems = registryIndex.items
  .filter((item) => (item.type === "registry:block" || item.type === "registry:ui") && item.meta?.kind !== "icon")
  .map((item) => `/view/${item.name}`)

// The projects in apps/, when `pnpm build:apps` has put their demos in out/.
const demos = await access(path.join(OUT, "demo")).then(
  async () => {
    const entries = await readdir(path.join(OUT, "demo"), { withFileTypes: true })
    return entries.filter((entry) => entry.isDirectory()).map((entry) => `/demo/${entry.name}`)
  },
  () => []
)

const PAGES = [
  "/",
  "/components",
  "/blocks",
  "/docs",
  "/themes",
  "/scenes",
  "/scenes/hero-builder",
  "/scenes/colour-studio",
  "/motion",
  "/templates",
  "/icons",
  "/docs/motion",
  "/docs/openui",
  "/motion/number-ticker",
  "/motion/aurora-background",
  "/blocks/pricing-toggle",
  ...fullPageItems,
  ...demos,
]
// SMOKE_ONLY=<regex> checks only the pages it matches, to go over new items quickly before the full run.
const only = process.env.SMOKE_ONLY ? new RegExp(process.env.SMOKE_ONLY) : null
const ROUTES = only ? PAGES.filter((page) => only.test(page)) : PAGES
const VIEWPORTS = [
  { label: "desktop", width: 1440, height: 900 },
  { label: "phone", width: 390, height: 844 },
]
// How many pages are open at once.
const AT_ONCE = Math.max(2, Math.min(8, os.availableParallelism()))
const { base, close } = await serveOut()
await mkdir(SHOTS, { recursive: true })

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const slug = (page) => (page === "/" ? "home" : page.slice(1).replaceAll("/", "_"))
let failures = 0

function report(ok, label, details = []) {
  if (!ok) failures++
  console.log(`${ok ? "ok  " : "FAIL"} ${label}`)
  for (const detail of details) console.log(`       ${detail}`)
}

/**
 * Opens a page and waits until nothing has been loading for half a second, the pages embedded in it
 * included. Playwright's "networkidle" means the same, but on /blocks, with its many frames, it now
 * and then never comes although every request has finished.
 */
async function open(page, url) {
  const loading = new Set()
  let last = Date.now()
  const end = last + 30_000
  page.on("request", (request) => loading.add(request))
  for (const event of ["requestfinished", "requestfailed"]) {
    page.on(event, (request) => {
      loading.delete(request)
      last = Date.now()
    })
  }
  await page.goto(url, { waitUntil: "load" })
  while (loading.size > 0 || Date.now() - last < 500) {
    if (Date.now() > end) {
      throw new Error(`${url} is still loading after 30 s: ${[...loading].map((request) => request.url()).join(", ")}`)
    }
    await sleep(50)
  }
}

/** Loads one page, lets it settle, and returns what is wrong with it. */
async function visit(name, { viewport, context, route }) {
  const page = await context.newPage()
  const problems = []
  page.on("console", (message) => message.type() === "error" && problems.push(`console: ${message.text()}`))
  page.on("pageerror", (error) => problems.push(`page error: ${error.message}`))
  page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`))
  await open(page, base + route)
  await sleep(1500)
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  if (overflow > 0) problems.push(`page is ${overflow}px wider than the viewport`)
  // The browser draws a select's arrow against the right border, whatever the padding.
  const bare = await page.evaluate(
    () => [...document.querySelectorAll("select")].filter((select) => getComputedStyle(select).appearance !== "none").length
  )
  if (bare > 0) problems.push(`${bare} select(s) keep the browser's own arrow: hide it and draw one inside the padding`)
  await page.screenshot({ path: path.join(SHOTS, `${name}-${viewport.label}-${slug(route)}.png`) })
  await page.close()
  return problems
}

for (const name of engines) {
  const engine = ENGINES[name]
  if (!engine) throw new Error(`Unknown engine "${name}". Use ${Object.keys(ENGINES).join(", ")}.`)
  const browser = await engine.launch()
  console.log(`\n${name} ${browser.version()}`)

  // Most of a page's time here is waiting for it to settle, so several are open at once. The report
  // keeps the order of the list.
  const contexts = await Promise.all(VIEWPORTS.map((viewport) => browser.newContext({ viewport, reducedMotion: "no-preference" })))
  const visits = VIEWPORTS.flatMap((viewport, i) => ROUTES.map((route) => ({ viewport, context: contexts[i], route })))
  const results = visits.map(() => Promise.withResolvers())
  let next = 0
  async function work() {
    while (next < visits.length) {
      const i = next++
      await visit(name, visits[i]).then(results[i].resolve, results[i].reject)
    }
  }
  for (let i = 0; i < AT_ONCE; i++) void work()
  for (const [i, { viewport, route }] of visits.entries()) {
    const problems = await results[i].promise
    report(problems.length === 0, `${viewport.label.padEnd(7)} ${route}`, problems)
  }
  await Promise.all(contexts.map((context) => context.close()))

  // The header at 1024px, the narrowest width with the whole menu in one row: everything in it has
  // to fit inside its padding, or a new menu link pushes the buttons off the screen.
  {
    const narrow = await browser.newContext({ viewport: { width: 1024, height: 768 } })
    const page = await narrow.newPage()
    await page.goto(`${base}/`, { waitUntil: "networkidle" })
    const over = await page.evaluate(() => {
      const row = document.querySelector("[data-site-header] > div")
      const end = row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingRight)
      return Math.ceil(Math.max(...[...row.children].map((child) => child.getBoundingClientRect().right)) - end)
    })
    report(over <= 0, `the header fits at 1024px${over > 0 ? ` (${over}px too wide)` : ""}`)
    await narrow.close()
  }

  const context = await browser.newContext({ viewport: VIEWPORTS[0] })
  const page = await context.newPage()

  // Spotlight card: the border light is a ring cut out with mask-composite.
  await page.goto(`${base}/view/features-bento`, { waitUntil: "networkidle" })
  const card = page.locator('[data-slot="spotlight-card"]').first()
  await card.scrollIntoViewIfNeeded()
  const box = await card.boundingBox()
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.4)
  await sleep(500)
  await card.screenshot({ path: path.join(SHOTS, `${name}-spotlight-hover.png`) })
  const composite = await card.evaluate((element) => {
    const ring = element.querySelector(":scope > div.z-10")
    return ring && getComputedStyle(ring).maskComposite
  })
  report(composite === "exclude", `spotlight ring mask-composite is "exclude" (got "${composite}")`)

  // Number ticker: switching the billing period rolls the prices.
  await page.goto(`${base}/view/pricing-toggle`, { waitUntil: "networkidle" })
  const prices = () => page.locator('[data-slot="number-ticker"] .sr-only').allTextContents()
  const yearly = await prices()
  await page.getByRole("radio", { name: /monthly/i }).click()
  await sleep(1000)
  const monthly = await prices()
  report(
    JSON.stringify(yearly) !== JSON.stringify(monthly),
    `pricing ticker changes with the period: ${yearly.join(" ")} → ${monthly.join(" ")}`
  )

  // Count-up tickers: numbers that start at zero roll to their values once in view.
  await page.goto(`${base}/view/stats-ticker`, { waitUntil: "networkidle" })
  await page.locator('[data-slot="number-ticker"]').first().scrollIntoViewIfNeeded()
  await sleep(2500)
  const counted = await page.locator('[data-slot="number-ticker"] .sr-only').allTextContents()
  report(
    counted.length > 0 && counted.every((text) => !/^0([.,]0+)?%?$/.test(text)),
    `stats count up in view: ${counted.join(" ")}`
  )

  // Aurora: the blob colours use relative colour syntax; if unsupported they vanish.
  await page.goto(`${base}/view/cta-aurora`, { waitUntil: "networkidle" })
  const blobs = await page.evaluate(
    () =>
      [...document.querySelectorAll('[data-slot="aurora-background"] *')].filter((element) =>
        getComputedStyle(element).backgroundImage.includes("gradient")
      ).length
  )
  report(blobs > 0, `aurora colours resolve (${blobs} gradient layers)`)

  // Orbit: WebKit leaves the items where they are when the keyframes do not name their start.
  await page.goto(`${base}/view/orbit`, { waitUntil: "networkidle" })
  const item = page.locator("[data-fui-orbit-item]").first()
  const before = await item.boundingBox()
  await sleep(1000)
  const after = await item.boundingBox()
  const moved = Math.hypot(after.x - before.x, after.y - before.y)
  report(moved > 1, `orbit items circle (${moved.toFixed(1)}px in a second)`)

  // Receipt printer: the button comes once the paper is out. WebKit never says that an animation
  // with an endDelay has finished, so a print that ends on a pause would leave it there for good.
  await page.goto(`${base}/view/receipt-printer`, { waitUntil: "networkidle" })
  const torn = await page
    .getByRole("button", { name: "Tear off" })
    .click({ timeout: 6000 })
    .then(() => page.locator('[data-slot="receipt-printer"]').getAttribute("data-state"))
    .catch(() => "never finished printing")
  report(torn === "torn", `receipt can be torn off once it is printed (${torn})`)

  // Search: the shortcut opens it, typing filters, Enter opens the first result.
  await page.goto(`${base}/`, { waitUntil: "networkidle" })
  await page.keyboard.press("ControlOrMeta+k")
  const search = page.getByRole("dialog", { name: "Search FreeUI" }).getByRole("combobox")
  await search.fill("pricing toggle")
  const first = (await page.getByRole("option").first().textContent())?.trim()
  await search.press("Enter")
  await page.waitForURL("**/blocks/pricing-toggle", { timeout: 5000 }).catch(() => {})
  report(
    new URL(page.url()).pathname === "/blocks/pricing-toggle",
    `search: "pricing toggle" → ${first?.slice(0, 40)} → ${new URL(page.url()).pathname}`
  )

  await context.close()
  await browser.close()
}

// What agents read: llms.txt and the skill each carry the rules on the generated look with the search
// for samples, and a recipe's install command leaves its proof blocks for when the real thing exists.
const skill = JSON.parse(await readFile(path.join(OUT, "r", "freeui-skill.json"), "utf8")).files[0].content
for (const [name, text] of [["llms.txt", await readFile(path.join(OUT, "llms.txt"), "utf8")], ["skill", skill]]) {
  const look = text.split("## Avoid the generated look")[1]?.split("\n## ")[0] ?? ""
  report(look.includes("grep -rnE") && look.includes("Kite"), `${name}: the rules on the generated look, with the search for samples`)
  const install = text.split("### Product landing page")[1]?.split("- Install them:")[1]?.split("\n")[0] ?? ""
  report(install.includes("hero-showcase") && !install.includes("logo-marquee"), `${name}: a recipe installs its proof blocks apart`)
}

// What search engines read: every public page names its own address as the canonical one, the sitemap
// lists those pages and no others, and the home page says what FreeUI is as data. The previews under
// /view are marked noindex, and the demos are projects of their own.
const listed = [...(await readFile(path.join(OUT, "sitemap.xml"), "utf8")).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url)
const origin = new URL(listed[0]).origin
const publicPages = (await readdir(OUT, { recursive: true })).filter((file) => file.endsWith(".html") && !/^(view|demo|_next)\/|^(404|_not-found)/.test(file))
const addresses = publicPages.map((file) => `${origin}/${file.replace(/(^|\/)index\.html$|\.html$/, "")}`.replace(/\/$/, ""))
const canonicals = await Promise.all(
  publicPages.map(async (file) => (await readFile(path.join(OUT, file), "utf8")).match(/<link rel="canonical" href="([^"]+)"/)?.[1])
)
const wrong = addresses.filter((address, i) => canonicals[i] !== address)
report(wrong.length === 0, `canonical: ${addresses.length - wrong.length} of ${addresses.length} public pages name their own address`, wrong.slice(0, 5))
const unlisted = addresses.filter((address) => !listed.includes(address))
const missing = listed.filter((url) => !addresses.includes(url))
report(unlisted.length + missing.length === 0, `sitemap: ${listed.length} pages listed, ${unlisted.length} left out, ${missing.length} that do not exist`, [...unlisted, ...missing].slice(0, 5))
const data = JSON.parse((await readFile(path.join(OUT, "index.html"), "utf8")).match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1] ?? "{}")["@graph"] ?? []
report(
  data.some((node) => node["@type"] === "WebSite" && node.url === origin) && data.some((node) => node["@type"] === "SoftwareSourceCode" && node.codeRepository),
  `structured data: the home page describes ${data.map((node) => node["@type"]).join(", ") || "nothing"}`
)

close()
console.log(failures ? `\n${failures} check(s) failed` : "\nall checks passed")
process.exit(failures ? 1 : 0)
