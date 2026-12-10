import { anchor } from "@/lib/paths"

import { cents, changeBetween, sum } from "./money"
import type { Holding, Security, State } from "./types"

export const securityOf = ({ securities }: State, symbol: string) =>
  securities.find((security) => security.symbol === symbol)

/** The security whose page is at an address, which has its symbol in lower case. */
export const securityAt = ({ securities }: State, path: string) =>
  securities.find((security) => security.symbol.toLowerCase() === path)

const closesOf = ({ prices }: State, symbol: string) => prices.closes[symbol] ?? []

/** A security's closing prices, oldest first. */
export const priceHistory = (state: State, symbol: string) =>
  closesOf(state, symbol).map((value, i) => ({ date: state.prices.days[i]!, value }))

export const priceOf = (state: State, symbol: string) => closesOf(state, symbol).at(-1) ?? 0

/** The price's change on the day, as a fraction. */
export function dayChange(state: State, symbol: string) {
  const [before = 0, last = 0] = closesOf(state, symbol).slice(-2)
  return before === 0 ? 0 : Math.round((last / before - 1) * 1e6) / 1e6
}

/** What some holdings were worth at the last close on or before a day or, before the first, at the first. */
export function worthOn(state: State, holdings: Holding[], date: string) {
  const day = Math.max(
    0,
    state.prices.days.findLastIndex((each) => each <= date)
  )
  return sum(holdings.map(({ symbol, shares }) => cents(shares * (closesOf(state, symbol)[day] ?? 0))))
}

/** What all that is owned was worth at the last close on or before a day. */
export const investedOn = (state: State, date = state.today) => worthOn(state, state.holdings, date)

/** The same, at every close. */
export const portfolioHistory = (state: State) =>
  state.prices.days.map((date) => ({ date, value: investedOn(state, date) }))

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
export function positions(state: State): Position[] {
  const total = investedOn(state)
  return state.holdings
    .map((holding): Position => {
      const security = securityOf(state, holding.symbol)!
      const price = priceOf(state, holding.symbol)
      const value = cents(holding.shares * price)
      return {
        ...security,
        ...holding,
        price,
        dayChange: dayChange(state, holding.symbol),
        value,
        gain: cents(value - holding.cost),
        gainPercent: changeBetween(holding.cost, value),
        weight: total === 0 ? 0 : value / total,
        history: closesOf(state, holding.symbol).slice(-30),
      }
    })
    .sort((a, b) => b.value - a.value)
}

const ASSET_CLASSES = [
  { id: "stocks", label: "Stocks" },
  { id: "bonds", label: "Bonds" },
  { id: "real-estate", label: "Real estate" },
] as const

export const allocation = (state: State) =>
  ASSET_CLASSES.map(({ id, label }) => ({
    id,
    label,
    value: sum(positions(state).filter((position) => position.assetClass === id).map((position) => position.value)),
  }))

export const watchlist = (state: State) =>
  state.securities
    .filter((security) => security.watched)
    .map(({ symbol, name }) => ({
      symbol,
      name,
      price: priceOf(state, symbol),
      change: dayChange(state, symbol),
      history: closesOf(state, symbol).slice(-30),
      href: anchor(`/investments/${symbol.toLowerCase()}`),
    }))
