import { accountsOf, balanceHistory, balanceOn } from "./balances"
import { dayChange, investedOn, priceHistory, priceOf, securityOf, worthOn } from "./investments"
import { cents, changeBetween, sum } from "./money"
import type { Security, State } from "./types"

/** What the investment accounts hold together at the end of a day: what is owned, and what there is besides. */
export const portfolioOn = (state: State, date = state.today) =>
  sum(accountsOf(state, "brokerage").map(({ id }) => balanceOn(state, id, date)))

/** The same, at every close. */
export function portfolioHistory(state: State) {
  const closed = new Set(state.prices.days)
  const ids = accountsOf(state, "brokerage").map(({ id }) => id)
  return balanceHistory(state, ids).filter(({ date }) => closed.has(date))
}

export type Position = Security & {
  shares: number
  /** What the shares cost in all. */
  cost: number
  price: number
  dayChange: number
  value: number
  gain: number
  gainPercent: number
  /** Its share of everything in the accounts, as a fraction. */
  weight: number
  /** The last thirty closes. */
  history: number[]
}

/** What is owned, in all the accounts or in one, the largest first. */
export function positions(state: State, account?: string): Position[] {
  const held = state.holdings.filter((holding) => !account || holding.account === account)
  const total = account ? balanceOn(state, account) : portfolioOn(state)
  return [...new Set(held.map(({ symbol }) => symbol))]
    .map((symbol): Position => {
      const holdings = held.filter((holding) => holding.symbol === symbol)
      const cost = sum(holdings.map((holding) => holding.cost))
      const value = worthOn(state, holdings, state.today)
      return {
        ...securityOf(state, symbol)!,
        shares: holdings.reduce((all, { shares }) => all + shares, 0),
        cost,
        price: priceOf(state, symbol),
        dayChange: dayChange(state, symbol),
        value,
        gain: cents(value - cost),
        gainPercent: changeBetween(cost, value),
        weight: total > 0 ? value / total : 0,
        history: priceHistory(state, symbol).slice(-30).map((point) => point.value),
      }
    })
    .sort((a, b) => b.value - a.value)
}

const ASSET_CLASSES = [
  { id: "stocks", label: "Stocks" },
  { id: "bonds", label: "Bonds" },
  { id: "real-estate", label: "Real estate" },
] as const

/** What there is of each kind of investment and, where it is not known of which, of any other. */
export function allocation(state: State) {
  const owned = positions(state)
  const other = cents(portfolioOn(state) - investedOn(state))
  return [
    ...ASSET_CLASSES.map(({ id, label }) => ({
      id: id as string,
      label: label as string,
      value: sum(owned.filter(({ assetClass }) => assetClass === id).map(({ value }) => value)),
    })),
    ...(other > 0 ? [{ id: "other", label: "Other", value: other }] : []),
  ]
}
