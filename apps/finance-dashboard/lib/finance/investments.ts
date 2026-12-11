import { anchor } from "@/lib/paths"

import { cents, sum } from "./money"
import type { Holding, State } from "./types"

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
  const [before = 0, last = before] = closesOf(state, symbol).slice(-2)
  return before === 0 ? 0 : Math.round((last / before - 1) * 1e6) / 1e6
}

/** The day that prices are from, when that is not today, such as on a Sunday. */
export function closedOn({ prices, today }: State) {
  const last = prices.days.at(-1)
  return last && last !== today ? last : null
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
