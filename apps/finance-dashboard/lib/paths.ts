import { BASE_PATH } from "@/lib/config"
import { firstDay, lastDay, monthOf } from "@/lib/finance/dates"

/**
 * The page of the accounts people add in the app, which says which one in its address. Every other
 * account has a page of its own, made when the app is built. Plain files cannot make more of them.
 */
export const ADDED = "added"

/** The page of an account. */
export const accountHref = (id: string) =>
  id.startsWith(`${ADDED}-`) ? `/accounts/${ADDED}?id=${id}` : `/accounts/${id}`

/** A page's address, for a plain anchor. Next.js adds the base path to its own links by itself. */
export const anchor = (path: string) => BASE_PATH + path

/** The page a plain anchor leads to, for the router. */
export const route = (href: string) => (href.startsWith(`${BASE_PATH}/`) ? href.slice(BASE_PATH.length) : href)

/** Which transactions the transactions page shows, by what its address asks for. */
export type Narrow = {
  category?: string
  /** An account's id. */
  account?: string
  /** Who was paid or, of what came in, what it was. See nameOf() in lib/finance/spending.ts. */
  name?: string
  /** Words to search for. */
  q?: string
  status?: "posted" | "pending"
  /** A month, such as "2026-11", or the first day and the last. */
  month?: string
  from?: string
  to?: string
}

/** The way to the transactions behind a figure: /transactions?category=Dining&month=2026-11 */
export function transactionsPath({ month, from, to, ...narrow }: Narrow) {
  const isWhole = from && from === firstDay(monthOf(from)) && to === lastDay(monthOf(from))
  const days = isWhole ? { month: monthOf(from) } : { month, from, to }
  const asked = Object.entries({ ...narrow, ...days }).flatMap(([name, value]) => (value ? [[name, value]] : []))
  return asked.length ? `/transactions?${new URLSearchParams(asked)}` : "/transactions"
}

/** The way to what is due on a day: /bills?month=2027-01&day=03 */
export const billsPath = (due: string) => `/bills?month=${monthOf(due)}&day=${due.slice(8)}`
