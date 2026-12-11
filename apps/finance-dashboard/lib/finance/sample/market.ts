import { dateOf, dayNumber, isWeekend } from "@/lib/finance/dates"
import type { Holding, Prices, Security } from "@/lib/finance/types"

import { seeded, SINCE, TODAY } from "./ledger"

/* Every company and fund here is made up. Prices come from a seeded generator, as the ledger does. */

export const securities: Security[] = [
  { symbol: "KITE", name: "Kite Labs", assetClass: "stocks", watched: true, about: "Launch planning software for product teams." },
  { symbol: "FERN", name: "Fernhill", assetClass: "stocks", watched: true, about: "Design tools, and where Amara works." },
  { symbol: "LUMO", name: "Lumio", assetClass: "stocks", watched: true, about: "Streaming and the televisions it plays on." },
  { symbol: "NPK", name: "Northpeak", assetClass: "stocks", watched: true, about: "Outdoor clothing and the shops that sell it." },
  { symbol: "TIDE", name: "Tidewater", assetClass: "stocks", watched: true, about: "Ports, ferries and coastal freight." },
  { symbol: "BRL", name: "Brightline", assetClass: "stocks", watched: true, about: "Regional railways and the stations on them." },
  { symbol: "HLGBX", name: "Global Bond Fund", assetClass: "bonds", watched: false, about: "Government and company bonds from thirty countries." },
  { symbol: "HLREX", name: "Real Estate Index Fund", assetClass: "real-estate", watched: false, about: "Two hundred property companies in one fund." },
]

export const holdings: Holding[] = [
  { symbol: "KITE", account: "brokerage", shares: 52, cost: 6240 },
  { symbol: "FERN", account: "brokerage", shares: 140, cost: 8100 },
  { symbol: "LUMO", account: "brokerage", shares: 180, cost: 5760 },
  { symbol: "NPK", account: "brokerage", shares: 85, cost: 3570 },
  { symbol: "HLGBX", account: "brokerage", shares: 1038.226, cost: 10600 },
  { symbol: "HLREX", account: "brokerage", shares: 154.12, cost: 4620 },
]

/**
 * What one share cost on the first day and costs today, how strongly it moves with the market, and
 * how much on its own. In the order the generator draws them.
 */
const PATHS: { symbol: string; from: number; price: number; beta: number; noise: number }[] = [
  { symbol: "KITE", from: 146.2, price: 182.4, beta: 1.3, noise: 0.024 },
  { symbol: "FERN", from: 57.85, price: 64.18, beta: 0.9, noise: 0.014 },
  { symbol: "LUMO", from: 31.4, price: 27.95, beta: 1.5, noise: 0.03 },
  { symbol: "NPK", from: 40.6, price: 48.72, beta: 1.1, noise: 0.018 },
  { symbol: "TIDE", from: 104.3, price: 112.36, beta: 0.8, noise: 0.016 },
  { symbol: "BRL", from: 171.5, price: 215.9, beta: 1.2, noise: 0.02 },
  { symbol: "HLGBX", from: 10.08, price: 10.42, beta: 0.05, noise: 0.002 },
  { symbol: "HLREX", from: 30.45, price: 31.85, beta: 0.5, noise: 0.007 },
]

/** The market as a whole, as a multiple of where it started: a climb, a dip in spring, a long recovery. */
const MARKET: [string, number][] = [
  ["2025-12-01", 1],
  ["2026-02-18", 1.07],
  ["2026-04-07", 0.92],
  ["2026-06-16", 1.02],
  ["2026-09-09", 1.09],
  ["2026-11-25", 1.13],
  [TODAY, 1.12],
]

/** The days the market was open: every weekday from the first day to today. */
const marketDays: string[] = []
for (let n = dayNumber(SINCE); n <= dayNumber(TODAY); n++) {
  if (!isWeekend(dateOf(n))) marketDays.push(dateOf(n))
}

function marketOn(date: string) {
  const t = dayNumber(date)
  const next = MARKET.findIndex(([anchor]) => dayNumber(anchor) >= t)
  if (next === -1) return MARKET.at(-1)![1]
  if (next === 0) return MARKET[0]![1]
  const [fromDate, from] = MARKET[next - 1]!
  const [toDate, to] = MARKET[next]!
  return from + ((to - from) * (t - dayNumber(fromDate))) / (dayNumber(toDate) - dayNumber(fromDate))
}

const cents = (n: number) => Math.round(n * 100) / 100

/**
 * A close for every market day: the market's path times a random walk of the security's own, bent
 * so it starts at `from` and ends at today's price to the cent.
 */
function closesOf({ from, price, beta, noise }: (typeof PATHS)[number], seed: number) {
  const random = seeded(seed)
  let own = 1
  const raw = marketDays.map((date) => {
    own *= 1 + (random() - 0.5) * noise
    return own * (1 + beta * (marketOn(date) - 1))
  })
  const first = raw[0]!
  const last = raw.at(-1)!
  const bend = (price * first) / (from * last) - 1
  return raw.map((value, i) => (i === raw.length - 1 ? price : cents(((from * value) / first) * (1 + (bend * i) / (raw.length - 1)))))
}

export const prices: Prices = {
  days: marketDays,
  closes: Object.fromEntries(PATHS.map((path, i) => [path.symbol, closesOf(path, 7001 + i * 131)])),
}
