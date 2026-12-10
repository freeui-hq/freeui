import { TODAY } from "@/lib/config"

import { cents, changeBetween, sum } from "./money"
import { closes, holdings, marketDays, securities } from "./sample/market"
import type { Holding, Security } from "./types"

export const securityOf = (symbol: string) => securities.find((security) => security.symbol === symbol)

/** A security's closing prices, oldest first. */
export const priceHistory = (symbol: string) =>
  (closes.get(symbol) ?? []).map((value, i) => ({ date: marketDays[i]!, value }))

export const priceOf = (symbol: string) => closes.get(symbol)?.at(-1) ?? 0

/** The price's change on the day, as a fraction. */
export function dayChange(symbol: string) {
  const [before = 0, last = 0] = closes.get(symbol)?.slice(-2) ?? []
  return before === 0 ? 0 : Math.round((last / before - 1) * 1e6) / 1e6
}

/** The brokerage account's value at every close: each holding's shares at that day's price. */
export const portfolioHistory = marketDays.map((date, i) => ({
  date,
  value: sum(holdings.map((holding) => cents(holding.shares * (closes.get(holding.symbol)?.[i] ?? 0)))),
}))

/** The portfolio's value at the last close on or before a day. */
export function investedOn(date = TODAY) {
  let value = portfolioHistory[0]?.value ?? 0
  for (const point of portfolioHistory) {
    if (point.date > date) break
    value = point.value
  }
  return value
}

export type Position = Holding &
  Security & {
    price: number
    dayChange: number
    value: number
    gain: number
    gainPercent: number
    /** Its share of the portfolio, as a fraction. */
    weight: number
    /** The last thirty closes. */
    history: number[]
  }

/** What is owned, the largest first. */
export function positions(): Position[] {
  const total = investedOn()
  return holdings
    .map((holding): Position => {
      const security = securityOf(holding.symbol)!
      const price = priceOf(holding.symbol)
      const value = cents(holding.shares * price)
      return {
        ...security,
        ...holding,
        price,
        dayChange: dayChange(holding.symbol),
        value,
        gain: cents(value - holding.cost),
        gainPercent: changeBetween(holding.cost, value),
        weight: total === 0 ? 0 : value / total,
        history: (closes.get(holding.symbol) ?? []).slice(-30),
      }
    })
    .sort((a, b) => b.value - a.value)
}

const ASSET_CLASSES = [
  { id: "stocks", label: "Stocks" },
  { id: "bonds", label: "Bonds" },
  { id: "real-estate", label: "Real estate" },
] as const

export const allocation = () =>
  ASSET_CLASSES.map(({ id, label }) => ({
    id,
    label,
    value: sum(positions().filter((position) => position.assetClass === id).map((position) => position.value)),
  }))

export const watchlist = () =>
  securities
    .filter((security) => security.watched)
    .map((security) => ({
      symbol: security.symbol,
      name: security.name,
      price: priceOf(security.symbol),
      change: dayChange(security.symbol),
      history: (closes.get(security.symbol) ?? []).slice(-30),
      href: `/investments/${security.symbol.toLowerCase()}`,
    }))
