/**
 * Pictures of every template, light and dark, for the home page and the Templates page. Live
 * templates in frames doubled what a page loads; a picture of each does the same job there.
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

import { shotWidths, templateShot } from "../components/site/home/showcase"
import { getEntries } from "../registry/catalog"
// @ts-expect-error A plain script without types.
import { serveOut } from "./serve-out.mjs"

const run = promisify(execFile)
const names = getEntries("template").map((entry) => entry.name)

async function main() {
  const { base, close } = await serveOut()
  const originals = await mkdtemp(path.join(tmpdir(), "freeui-shots-"))
  await mkdir("public/images/templates", { recursive: true })
  const browser = await chromium.launch()
  try {
    await Promise.all(
      [false, true].map(async (dark) => {
        const page = await browser.newPage({
          viewport: { width: 1280, height: 720 },
          // The pictures are shown near this size, so a sharp screen needs twice the pixels.
          deviceScaleFactor: 2,
          colorScheme: dark ? "dark" : "light",
          reducedMotion: "reduce",
        })
        for (const name of names) {
          await page.goto(`${base}/view/${name}`, { waitUntil: "networkidle" })
          // The Agent Console plays a script; its picture is the finished first step.
          await page.waitForTimeout(1500)
          const original = path.join(originals, `${name}-${dark}.png`)
          await page.screenshot({ path: original })
          await Promise.all(
            shotWidths.map((width) =>
              run("cwebp", ["-quiet", "-q", "86", "-sharp_yuv", "-resize", String(width), "0", original, "-o", `public${templateShot(name, dark, width)}`])
            )
          )
        }
      })
    )
  } finally {
    await browser.close()
    close()
    await rm(originals, { recursive: true })
  }
  console.log(`${names.length * 2} pictures in public/images/templates`)
}

await main()
