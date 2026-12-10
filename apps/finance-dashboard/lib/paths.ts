import { BASE_PATH } from "@/lib/config"

/** A page's address, for a plain anchor. Next.js adds the base path to its own links by itself. */
export const anchor = (path: string) => BASE_PATH + path

/** The page a plain anchor leads to, for the router. */
export const route = (href: string) => (href.startsWith(`${BASE_PATH}/`) ? href.slice(BASE_PATH.length) : href)

/** Which transactions the transactions page shows, by what its address asks for. */
export type Narrow = {
  category?: string
  /** An account's id. */
  account?: string
  /** A shop, an employer, or whatever else they are called. */
  name?: string
  /** Words to search for. */
  q?: string
  status?: "posted" | "pending"
  /** A month, such as "2026-11", or the first day and the last. */
  month?: string
  from?: string
  to?: string
}

/** The address of the transactions page, narrowed to what a figure counts: /transactions?category=Dining&month=2026-11 */
export const transactionsPath = (to: Narrow) =>
  `/transactions?${new URLSearchParams(Object.entries(to).filter(([, value]) => value))}`
