// Smoke test for the static export in out/, in real browser engines.
//
//   pnpm build && pnpm smoke                # WebKit and Firefox (the default)
//   pnpm smoke chromium,webkit,firefox      # pick engines
//
// Serves out/ the way Cloudflare does (/components → components.html, unknown → 404.html),
// loads key pages at desktop and phone widths, and fails on console errors, page errors,
// failed requests or horizontal overflow. Also checks a few things that differ between
// engines: the spotlight ring mask, the number ticker and the aurora colours.
// Screenshots go to smoke-shots/ for review.
import { mkdir, readFile, stat } from "node:fs/promises"
import { createServer } from "node:http"
import path from "node:path"
import { chromium, firefox, webkit } from "playwright"

const OUT = path.resolve("out")
const SHOTS = path.resolve("smoke-shots")
const ENGINES = { chromium, webkit, firefox }
const engines = (process.argv[2] ?? "webkit,firefox").split(",")

// Every block (and later every template) is loaded on its own preview page, so new ones
// are covered without editing this list.
const registryIndex = JSON.parse(await readFile(path.join(OUT, "r", "registry.json"), "utf8"))
const fullPageItems = registryIndex.items
  .filter((item) => item.type === "registry:block")
  .map((item) => `/view/${item.name}`)

const PAGES = [
  "/",
  "/components",
  "/blocks",
  "/docs",
  "/components/number-ticker",
  "/components/aurora-background",
  "/blocks/pricing-toggle",
  ...fullPageItems,
]
const VIEWPORTS = [
  { label: "desktop", width: 1440, height: 900 },
  { label: "phone", width: 390, height: 844 },
]
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
}

async function findFile(url) {
  const pathname = decodeURIComponent(new URL(url, "http://x").pathname).replace(/\/$/, "") || "/index"
  for (const candidate of [pathname, `${pathname}.html`, `${pathname}/index.html`]) {
    const file = path.join(OUT, candidate)
    if (!file.startsWith(OUT)) return null
    const info = await stat(file).catch(() => null)
    if (info?.isFile()) return file
  }
  return null
}

const server = createServer(async (request, response) => {
  const file = await findFile(request.url)
  const body = file ?? path.join(OUT, "404.html")
  response.writeHead(file ? 200 : 404, { "content-type": TYPES[path.extname(body)] ?? "application/octet-stream" })
  response.end(await readFile(body))
})
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
const base = `http://127.0.0.1:${server.address().port}`
await mkdir(SHOTS, { recursive: true })

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const slug = (page) => (page === "/" ? "home" : page.slice(1).replaceAll("/", "_"))
let failures = 0

function report(ok, label, details = []) {
  if (!ok) failures++
  console.log(`${ok ? "ok  " : "FAIL"} ${label}`)
  for (const detail of details) console.log(`       ${detail}`)
}

for (const name of engines) {
  const engine = ENGINES[name]
  if (!engine) throw new Error(`Unknown engine "${name}". Use ${Object.keys(ENGINES).join(", ")}.`)
  const browser = await engine.launch()
  console.log(`\n${name} ${browser.version()}`)

  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({ viewport, reducedMotion: "no-preference" })
    for (const route of PAGES) {
      const page = await context.newPage()
      const problems = []
      page.on("console", (message) => message.type() === "error" && problems.push(`console: ${message.text()}`))
      page.on("pageerror", (error) => problems.push(`page error: ${error.message}`))
      page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`))
      await page.goto(base + route, { waitUntil: "networkidle" })
      await sleep(1500)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      if (overflow > 0) problems.push(`page is ${overflow}px wider than the viewport`)
      await page.screenshot({ path: path.join(SHOTS, `${name}-${viewport.label}-${slug(route)}.png`) })
      report(problems.length === 0, `${viewport.label.padEnd(7)} ${route}`, problems)
      await page.close()
    }
    await context.close()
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

  await context.close()
  await browser.close()
}

server.close()
console.log(failures ? `\n${failures} check(s) failed` : "\nall checks passed")
process.exit(failures ? 1 : 0)
