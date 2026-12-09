/**
 * Runs after `shadcn build`. Sources load sample photos from the root (/images/...), which only
 * resolves on this site, so every installable file gets the registry's origin in front, and the
 * CLI tells people after install that the photos are samples to replace.
 */
import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { siteConfig } from "../config/site"
import { withImageOrigin } from "../lib/source"

const OUT = path.join(process.cwd(), "public/r")
const ORIGIN = (process.env.REGISTRY_URL ?? siteConfig.url).replace(/\/$/, "")
const DOCS = `The sample photos load from ${ORIGIN}. They are AI-generated stand-ins: replace them with your own before you ship.`

type Item = { files?: { content?: string }[]; docs?: string }

async function main() {
  let changed = 0
  for (const name of await readdir(OUT)) {
    if (!name.endsWith(".json") || name === "registry.json") continue
    const file = path.join(OUT, name)
    const item = JSON.parse(await readFile(file, "utf8")) as Item
    let touched = false
    for (const entry of item.files ?? []) {
      if (typeof entry.content !== "string") continue
      const content = withImageOrigin(entry.content, ORIGIN)
      if (content === entry.content) continue
      entry.content = content
      touched = true
    }
    if (!touched) continue
    item.docs = DOCS
    await writeFile(file, JSON.stringify(item, null, 2))
    changed++
  }
  console.log(`Photo URLs point at ${ORIGIN} in ${changed} registry items.`)
}

main()
