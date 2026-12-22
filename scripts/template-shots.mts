/**
 * Pictures of the templates on the home page, light and dark. Six live templates in frames doubled
 * what the page loads; a picture of each does the same job there.
 *
 *   pnpm build && pnpm shots
 *
 * Reads the built site in out/ and writes public/images/templates/ with cwebp.
 */
import { execFile } from "node:child_process"
import { mkdir, mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { promisify } from "node:util"
import { chromium } from "playwright"

import { showcaseTemplates, templateShot } from "../components/site/home/showcase"
// @ts-expect-error A plain script without types.
import { serveOut } from "./serve-out.mjs"

const run = promisify(execFile)

async function main() {
  const { base, close } = await serveOut()
  const originals = await mkdtemp(path.join(tmpdir(), "freeui-shots-"))
  await mkdir("public/images/templates", { recursive: true })
  const browser = await chromium.launch()
  try {
    await Promise.all(
      [false, true].map(async (dark) => {
        const page = await browser.newPage({
          viewport: { width: 1280, height: 800 },
          colorScheme: dark ? "dark" : "light",
          reducedMotion: "reduce",
        })
        for (const name of showcaseTemplates) {
          await page.goto(`${base}/view/${name}`, { waitUntil: "networkidle" })
          // The Agent Console plays a script; its picture is the finished first step.
          await page.waitForTimeout(1500)
          const original = path.join(originals, `${name}-${dark}.png`)
          await page.screenshot({ path: original })
          await run("cwebp", ["-quiet", "-q", "80", "-resize", "960", "0", original, "-o", `public${templateShot(name, dark)}`])
        }
      })
    )
  } finally {
    await browser.close()
    close()
    await rm(originals, { recursive: true })
  }
  console.log(`${showcaseTemplates.length * 2} pictures in public/images/templates`)
}

await main()
