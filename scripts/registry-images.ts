/**
 * Runs after `shadcn build`. Sources load sample photos from the root (/images/...), which only
 * resolves on this site, so every installable file gets the registry's origin in front. After
 * install, the CLI prints each item's note on what in it is made up and needs replacing. A template
 * prints one line for itself and one for each block it brings, so each line names its item.
 */
import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { siteConfig } from "../config/site"
import { withImageOrigin } from "../lib/source"
import { proofBlocks } from "../registry/recipes"
import { sampleNames, sampleProduct } from "../registry/samples"

const OUT = path.join(process.cwd(), "public/r")
const ORIGIN = (process.env.REGISTRY_URL ?? siteConfig.url).replace(/\/$/, "")
const SAMPLES = new RegExp(`\\b(${sampleNames.join("|")})\\b`)

type Item = { name: string; title?: string; files?: { content?: string }[]; docs?: string; meta?: { kind?: string } }

function note(item: Item, samples: boolean, photos: boolean) {
  const what = [
    samples ? `its copy is a sample about ${sampleProduct}, a made-up product` : null,
    photos ? `its photos are AI-generated samples from ${ORIGIN}` : null,
  ].filter(Boolean)
  const needs = proofBlocks[item.name]
  return [
    `${item.title ?? item.name}: ${what.join(", and ")}.`,
    `Replace ${photos ? "them" : "it"} before you ship.`,
    needs ? `Show it only with ${needs}.` : null,
  ]
    .filter(Boolean)
    .join(" ")
}

async function main() {
  let changed = 0
  for (const name of await readdir(OUT)) {
    if (!name.endsWith(".json") || name === "registry.json") continue
    const file = path.join(OUT, name)
    const item = JSON.parse(await readFile(file, "utf8")) as Item
    // The skill names the samples in its rules; it has none of its own.
    if (item.meta?.kind === "skill") continue
    let photos = false
    let samples = false
    for (const entry of item.files ?? []) {
      if (typeof entry.content !== "string") continue
      samples ||= SAMPLES.test(entry.content)
      const content = withImageOrigin(entry.content, ORIGIN)
      if (content === entry.content) continue
      entry.content = content
      photos = true
    }
    if (!photos && !samples) continue
    item.docs = note(item, samples, photos)
    await writeFile(file, JSON.stringify(item, null, 2))
    if (photos) changed++
  }
  console.log(`Photo URLs point at ${ORIGIN} in ${changed} registry items.`)
}

main()
