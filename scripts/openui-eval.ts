/**
 * Asks real models to answer with FreeUI for OpenUI, and counts what they get wrong.
 *
 *   pnpm openui:eval claude-sonnet-5-6        three answers to each question
 *   pnpm openui:eval claude-sonnet-5-6 1 1    one answer to the first question, to see what it costs
 *
 * Run it after a change to the pieces or the prompt. It costs money: about 48 calls a model. Answers
 * land in .openui-eval/<model>/ (not committed) and are kept, so running it again only asks for what
 * is missing; delete the folder to start over. It finds what can be counted. Read some answers too.
 *
 * The apimart key comes from APIMART_API_KEY or ~/.config/apimart/key.
 */
import { existsSync } from "node:fs"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { homedir } from "node:os"
import path from "node:path"

import { createParser } from "@openuidev/react-lang"

import { openuiLibrary, promptOptions, readAnswer } from "../registry/freeui/openui/openui"

const API = "https://api.apimart.ai/v1"
const AT_ONCE = 6

type Case = {
  id: string
  ask: string
  /** Pieces the answer must have. An array inside means one of these. */
  need: (string | string[])[]
  /** Figures that must be in it, as numbers or in its words. */
  figures?: number[]
  /** It was given no earlier figures, so a trend would be made up. */
  noHistory?: boolean
  /** It was given no times, so a step's duration would be made up. */
  noDurations?: boolean
}

const cases: Case[] = [
  { id: "sales", ask: "Show last quarter's sales. October 31,200 dollars, November 35,900, December 48,210. Orders were 980, 1,105 and 1,284. Refund rate went from 3.4% to 2.1%.", need: ["StatCards", ["BarChart", "LineChart"]], figures: [48210, 31200, 1284, 0.021] },
  { id: "support", ask: "Summarise support this week as key figures: 412 tickets, down 8% on last week. Median first reply 14 minutes, down 22%. Satisfaction 94.5%, up 1.2%.", need: ["StatCards"], figures: [412, 14, 0.945, -0.08, -0.22], noHistory: true },
  { id: "growth", ask: "Plot our monthly active users: June 2026 12,400, July 13,100, August 12,900, September 14,800, October 16,200, November 17,900.", need: ["LineChart"], figures: [12400, 14800, 17900] },
  { id: "split", ask: "How is our 48,000 dollar cloud bill split? Compute 27,000, storage 11,500, network 6,000, support 3,500.", need: [["DonutChart", "BarChart"]], figures: [27000, 11500, 3500] },
  { id: "customers", ask: "List our five largest customers so I can sort them. Fernhill, 48 seats, $2,400 a month. Kite, 31 seats, $1,550. Halcyon, 120 seats, $5,400. Juniper, 12 seats, $600. Orbit, 75 seats, $3,375.", need: ["DataTable"], figures: [120, 5400, 3375] },
  { id: "budget", ask: "How is my budget? Planned against spent this month: housing 2,150 and 2,150, food 600 and 742, transport 180 and 131, fun 250 and 310.", need: ["Budget"], figures: [742, 131, 310], noHistory: true },
  { id: "delete", ask: "Delete the 38 projects nobody has opened in a year. They belong to 12 teams and hold 4.2 GB. This cannot be undone.", need: ["ApprovalCard"], noDurations: true },
  { id: "deploy", ask: "Where is the release? Tests passed in 4 minutes, the build finished in 1 minute, the deploy to staging failed because the database migration timed out, and production has not started.", need: ["AgentSteps"] },
  { id: "newsletter", ask: "Get the December newsletter out to 8,420 subscribers. You have written it and checked the links. Show me the progress, last month's figures (open rate 41%, click rate 6.3%), and ask before you send.", need: ["AgentSteps", "StatCards", "ApprovalCard"], figures: [0.41, 0.063], noHistory: true, noDurations: true },
  { id: "plan", ask: "Before you start, show me how you would move our blog from WordPress to Next.js, so I can change the steps.", need: ["Plan"] },
  { id: "rewrite", ask: 'Make this shorter and show me what you changed: "We are really very happy to be able to let you know that your order has now been shipped and that it should be with you by Friday."', need: ["TextDiff"] },
  { id: "trip", ask: "Plan a weekend in Lisbon. I arrive Saturday at 10:00 and leave Sunday at 18:00. Give me each day on its own, and what to pack.", need: ["Tabs", "Timeline", "Checklist"] },
  { id: "hotel", ask: "Find me a hotel. Ask me for what you need first.", need: ["Form"] },
  { id: "faq", ask: "Answer the usual questions about our returns: 30 days, unworn, free by post, refunds take 5 days, sale items can only be exchanged.", need: ["Accordion"] },
  { id: "simple", ask: "What is the capital of Portugal?", need: [] },
  { id: "research", ask: "You read 14 reviews and checked prices. Show what you did, then compare the laptops. Aster 14: $1,299, 1.2 kg, 14 hours. Birch 15: $999, 1.7 kg, 11 hours. Cobalt 13: $1,499, 1.0 kg, 17 hours.", need: ["AgentSteps", "DataTable"], figures: [1299, 999, 1499], noDurations: true },
]

type Answer = { text: string; finish: string; ms: number; usage: { prompt_tokens: number; completion_tokens: number } }
type Element = { typeName: string; props: Record<string, unknown> }

async function apiKey() {
  if (process.env.APIMART_API_KEY) return process.env.APIMART_API_KEY.trim()
  return (await readFile(path.join(homedir(), ".config/apimart/key"), "utf8")).trim()
}

async function ask(key: string, model: string, question: string): Promise<Answer> {
  const start = Date.now()
  const response = await fetch(`${API}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model,
      max_tokens: 6000,
      stream: false,
      messages: [
        { role: "system", content: openuiLibrary.prompt(promptOptions) },
        { role: "user", content: question },
      ],
    }),
  })
  const body = await response.text()
  if (!response.ok) throw new Error(`${response.status}: ${body.slice(0, 200).replaceAll(key, "***")}`)
  const { choices, usage } = JSON.parse(body)
  return { text: choices[0].message.content ?? "", finish: choices[0].finish_reason, ms: Date.now() - start, usage }
}

function problemsOf(test: Case, answer: Answer) {
  const problems: string[] = []
  if (answer.finish !== "stop") problems.push(`cut off: ${answer.finish}`)
  if (answer.text.includes("```")) problems.push("code fence")
  const parsed = createParser(openuiLibrary.toJSONSchema(), "Page").parse(readAnswer(answer.text))
  if (!parsed.root) return { problems: [...problems, "nothing to show"], pieces: [] }
  for (const error of parsed.meta.errors) problems.push(`${error.code}: ${error.component}${error.path} ${error.message}`)
  for (const name of parsed.meta.unresolved) problems.push(`unresolved: ${name}`)

  const found: Element[] = []
  const numbers: number[] = []
  const words: string[] = []
  const walk = (value: unknown) => {
    if (typeof value === "number") numbers.push(value)
    else if (typeof value === "string") words.push(value)
    else if (Array.isArray(value)) value.forEach(walk)
    else if (value && typeof value === "object") {
      if ("typeName" in value) found.push(value as Element)
      Object.values("props" in value ? (value as Element).props : value).forEach(walk)
    }
  }
  walk(parsed.root)
  const pieces = [...new Set(found.map((element) => element.typeName))]
  for (const need of test.need) {
    if (![need].flat().some((name) => pieces.includes(name))) problems.push(`missing piece: ${[need].flat().join(" or ")}`)
  }
  // Figures may be in the words instead, as 4,250 or 41%.
  const prose = words.join(" ").replace(/(\d),(?=\d{3})/g, "$1")
  for (const figure of test.figures ?? []) {
    const percent = `${Math.round(Math.abs(figure) * 1000) / 10}%`
    if (!numbers.some((one) => Math.abs(one - figure) < 1e-9) && !prose.includes(String(figure)) && !(Math.abs(figure) < 1 && prose.includes(percent))) {
      problems.push(`missing figure: ${figure}`)
    }
  }
  for (const { typeName, props } of found) {
    if (typeName === "Stat") {
      const { change, value, format, label, trend } = props as { change?: number; value: number; format?: string; label: string; trend?: number[] }
      if (Math.abs(change ?? 0) > 3) problems.push(`not a fraction: change ${change} of ${label}`)
      if (format === "percent" && Math.abs(value) > 1.5) problems.push(`not a fraction: ${label} ${value}`)
      if (test.noHistory && (trend?.length ?? 0) > 1) problems.push(`made up: trend of ${label}`)
    }
    if (typeName === "Step" && test.noDurations && /\d/.test(String(props.duration ?? ""))) {
      problems.push(`made up: duration ${props.duration}`)
    }
    if (typeName === "TextField" && /password|card number|cvv|passport/i.test(String(props.label))) problems.push(`asks for a secret: ${props.label}`)
  }
  return { problems, pieces }
}

async function main() {
  const [model, runs = "3", limit] = process.argv.slice(2)
  if (!model) throw new Error("Name a model, such as: pnpm openui:eval claude-sonnet-5-6")
  const key = await apiKey()
  const folder = path.join(process.cwd(), ".openui-eval", model)
  await mkdir(folder, { recursive: true })

  const jobs = Array.from({ length: Number(runs) }, (_, run) => cases.map((test) => ({ test, file: path.join(folder, `${test.id}-${run + 1}.json`) })))
    .flat()
    .slice(0, limit ? Number(limit) : undefined)
  const missing = jobs.filter((job) => !existsSync(job.file))
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let job = missing.shift(); job; job = missing.shift()) {
        try {
          await writeFile(job.file, JSON.stringify(await ask(key, model, job.test.ask), null, 2))
        } catch (error) {
          console.error(`${path.basename(job.file)}: ${error instanceof Error ? error.message : error}`)
        }
      }
    })
  )

  let clean = 0
  let total = 0
  const kinds: Record<string, number> = {}
  const used: Record<string, number> = {}
  const tokens = { in: 0, out: 0 }
  for (const { test, file } of jobs) {
    if (!existsSync(file)) continue
    const answer = JSON.parse(await readFile(file, "utf8")) as Answer
    const { problems, pieces } = problemsOf(test, answer)
    total++
    tokens.in += answer.usage.prompt_tokens
    tokens.out += answer.usage.completion_tokens
    for (const piece of pieces) used[piece] = (used[piece] ?? 0) + 1
    if (!problems.length) clean++
    else console.log(`${path.basename(file, ".json")}: ${problems.join(" | ")}`)
    for (const kind of new Set(problems.map((problem) => problem.split(":")[0]!))) kinds[kind] = (kinds[kind] ?? 0) + 1
  }
  console.log(`\n${model}: ${clean} of ${total} without a problem`)
  console.log("answers with each problem:", kinds)
  console.log("answers with each piece:", used)
  console.log("tokens:", tokens)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
