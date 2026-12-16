/**
 * Generates the photo sets in registry/photos.ts and encodes them for the site.
 *
 *   pnpm photos                 every photo that is missing
 *   pnpm photos upland          one set
 *   pnpm photos upland/ridge    one photo, and its night version
 *   pnpm photos --redo upland/ridge   throw the original away and generate it again
 *
 * Originals land in .photos/<set>/<id>.png (not committed). Each is encoded with cwebp into
 * public/images/scenes/<set>/<id>.webp at the width its shape needs. A night version is generated
 * from its day photo, so the two share a layout. Running it again only does what is missing.
 *
 * The apimart key comes from APIMART_API_KEY or ~/.config/apimart/key.
 */
import { execFile } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises"
import { homedir } from "node:os"
import path from "node:path"
import { promisify } from "node:util"

import { encodeWidth, photoPath, photoSets, type Photo, type PhotoSet } from "../registry/photos"

const run = promisify(execFile)
const API = "https://api.apimart.ai/v1"
const MODEL = "gemini-3-pro-image-preview"
const ORIGINALS = path.join(process.cwd(), ".photos")
const PUBLIC = path.join(process.cwd(), "public")
const QUALITY = "72"
/** The most a photo may weigh: a wide hero photo carries the page, the rest sit beside words. */
const budgetKB: Record<Photo["aspect"], number> = { "21:9": 240, "16:9": 240, "3:2": 140, "4:3": 140, "1:1": 140, "9:16": 140 }

type Job = { set: PhotoSet; photo: Photo; night: boolean }

async function apiKey() {
  if (process.env.APIMART_API_KEY) return process.env.APIMART_API_KEY.trim()
  const file = path.join(homedir(), ".config/apimart/key")
  if (existsSync(file)) return (await readFile(file, "utf8")).trim()
  throw new Error("No apimart key: set APIMART_API_KEY or write it to ~/.config/apimart/key")
}

const original = (job: Job) => path.join(ORIGINALS, job.set.id, `${job.photo.id}${job.night ? "-night" : ""}.png`)
const encoded = (job: Job) => path.join(PUBLIC, photoPath(job.set.id, job.photo.id, job.night))
const label = (job: Job) => `${job.set.id}/${job.photo.id}${job.night ? " (night)" : ""}`

async function call<T>(key: string, url: string, body?: unknown): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (response.ok) return (await response.json()) as T
    const text = await response.text()
    // Rate limits and server hiccups are worth another try; a bad request or an empty balance is not.
    if ((response.status === 429 || response.status >= 500) && attempt < 5) {
      await sleep(attempt * 5000)
      continue
    }
    throw new Error(`${response.status} from ${url}: ${text.slice(0, 300)}`)
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type Submitted = { data: { task_id: string }[] }
type Task = {
  data: {
    status: "pending" | "processing" | "completed" | "failed" | "cancelled"
    result?: { images: { url: string[] }[] }
    error?: { message: string }
  }
}

async function generate(key: string, job: Job) {
  const { set, photo, night } = job
  // The subject goes first: led by the art direction, the model drew the set's setting and ignored the subject.
  const prompt = `${night ? photo.night : photo.prompt}\n\nArt direction: ${set.style}`
  const body: Record<string, unknown> = { model: MODEL, prompt, size: photo.aspect, n: 1, resolution: "2K" }
  if (night) {
    const day = await readFile(original({ ...job, night: false }))
    body.image_urls = [`data:image/png;base64,${day.toString("base64")}`]
  }
  const submitted = await call<Submitted>(key, `${API}/images/generations`, body)
  const id = submitted.data[0]?.task_id
  if (!id) throw new Error(`No task id for ${label(job)}`)

  const started = Date.now()
  for (;;) {
    await sleep(6000)
    const task = await call<Task>(key, `${API}/tasks/${id}?language=en`)
    const { status } = task.data
    if (status === "completed") {
      const url = task.data.result?.images[0]?.url[0]
      if (!url) throw new Error(`No image in ${label(job)}`)
      const image = await fetch(url)
      if (!image.ok) throw new Error(`${image.status} downloading ${label(job)}`)
      await mkdir(path.dirname(original(job)), { recursive: true })
      await writeFile(original(job), Buffer.from(await image.arrayBuffer()))
      return
    }
    if (status === "failed" || status === "cancelled") {
      throw new Error(`${label(job)} ${status}: ${task.data.error?.message ?? "no reason given"}`)
    }
    if (Date.now() - started > 10 * 60_000) throw new Error(`${label(job)} took over ten minutes`)
  }
}

async function encode(job: Job) {
  const out = encoded(job)
  if (existsSync(out) && (await stat(out)).mtimeMs >= (await stat(original(job))).mtimeMs) return false
  await mkdir(path.dirname(out), { recursive: true })
  const width = String(encodeWidth[job.photo.aspect])
  const args = ["-quiet", "-m", "6", "-sharp_yuv", "-metadata", "none", "-resize", width, "0", original(job), "-o", out]
  await run("cwebp", ["-q", QUALITY, ...args])
  // Foliage, brick and film grain cost bytes; a photo over its budget is encoded again to fit it.
  const budget = budgetKB[job.photo.aspect] * 1024
  if ((await stat(out)).size > budget) await run("cwebp", ["-size", String(budget), "-pass", "6", ...args])
  return true
}

function selected(args: string[]) {
  const filters = args.filter((arg) => !arg.startsWith("--"))
  const jobs: Job[] = []
  for (const set of photoSets) {
    for (const photo of set.photos) {
      const wanted = !filters.length || filters.some((f) => f === set.id || f === `${set.id}/${photo.id}`)
      if (!wanted) continue
      jobs.push({ set, photo, night: false })
      if (photo.night) jobs.push({ set, photo, night: true })
    }
  }
  if (filters.length && !jobs.length) throw new Error(`Nothing matches ${filters.join(", ")}`)
  return jobs
}

/** Runs the jobs a few at a time and collects what failed. */
async function pool(jobs: Job[], size: number, work: (job: Job) => Promise<void>) {
  const queue = [...jobs]
  const failures: string[] = []
  async function worker() {
    for (let job = queue.shift(); job; job = queue.shift()) {
      await work(job).catch((error: Error) => failures.push(`${label(job)}: ${error.message}`))
    }
  }
  await Promise.all(Array.from({ length: size }, worker))
  return failures
}

async function main() {
  const args = process.argv.slice(2)
  const jobs = selected(args)
  if (args.includes("--redo")) {
    for (const job of jobs) await rm(original(job), { force: true })
  }
  const missing = jobs.filter((job) => !existsSync(original(job)))
  const key = missing.length ? await apiKey() : ""
  if (missing.length) console.log(`Generating ${missing.length} of ${jobs.length} photos with ${MODEL}...`)

  // Night versions are made from their day photo, so every day photo goes first.
  const make = async (job: Job) => {
    if (!existsSync(original(job))) {
      if (job.night && !existsSync(original({ ...job, night: false }))) throw new Error("its day photo failed")
      await generate(key, job)
      console.log(`  made ${label(job)}`)
    }
    if (await encode(job)) {
      const size = (await stat(encoded(job))).size
      console.log(`  encoded ${label(job)}: ${Math.round(size / 1024)} KB`)
    }
  }
  const failures = [
    ...(await pool(jobs.filter((job) => !job.night), 4, make)),
    ...(await pool(jobs.filter((job) => job.night), 4, make)),
  ]
  if (failures.length) {
    console.error(`\n${failures.length} failed:\n${failures.map((f) => `  ${f}`).join("\n")}`)
    process.exit(1)
  }
  console.log("Done.")
}

main().catch((error: Error) => {
  console.error(error.message)
  process.exit(1)
})
