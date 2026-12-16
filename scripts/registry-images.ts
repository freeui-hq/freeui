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
import { sampleNames, samplePlaces, sampleProduct } from "../registry/samples"

const OUT = path.join(process.cwd(), "public/r")
const ORIGIN = (process.env.REGISTRY_URL ?? siteConfig.url).replace(/\/$/, "")
const SAMPLES = new RegExp(`\\b(${sampleNames.join("|")})\\b`)

type Item = { name: string; title?: string; files?: { content?: string }[]; docs?: string; meta?: { kind?: string } }

/** What a sample name is, for the note: the product, a place or maker, or a company. */
function sampleOf(name: string) {
  if (name === sampleProduct) return `${name}, a made-up product`
  if (samplePlaces.includes(name)) return `${name}, a made-up place`
  return `${name}, a made-up company`
}

// Photos of people and covers are samples to replace. The photo sets in /images/scenes are CC0 and
// may stay, so the note only asks for them to be copied into the project.
function note(item: Item, sample: string | null, photos: boolean, scenes: boolean) {
  const what = [
    sample ? `its copy is a sample about ${sampleOf(sample)}` : null,
    photos ? `its photos are AI-generated samples from ${ORIGIN}` : null,
  ].filter(Boolean)
  const needs = proofBlocks[item.name]
  const keep = `its scene photos are free under CC0: keep them if they fit, but copy them from ${ORIGIN}/images/scenes into public/images/scenes rather than loading them from there.`
  const title = item.title ?? item.name
  return [
    what.length ? `${title}: ${what.join(", and ")}. Replace ${what.length > 1 || photos ? "them" : "it"} before you ship.` : null,
    scenes ? (what.length ? `${keep[0]!.toUpperCase()}${keep.slice(1)}` : `${title}: ${keep}`) : null,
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
    let scenes = false
    let sample: string | null = null
    for (const entry of item.files ?? []) {
      if (typeof entry.content !== "string") continue
      sample ??= SAMPLES.exec(entry.content)?.[1] ?? null
      photos ||= /["'`(]\/images\/(?!scenes\/)/.test(entry.content)
      scenes ||= /["'`(]\/images\/scenes\//.test(entry.content)
      entry.content = withImageOrigin(entry.content, ORIGIN)
    }
    if (!photos && !scenes && !sample) continue
    item.docs = note(item, sample, photos, scenes)
    await writeFile(file, JSON.stringify(item, null, 2))
    if (photos || scenes) changed++
  }
  console.log(`Photo URLs point at ${ORIGIN} in ${changed} registry items.`)
}

main()
