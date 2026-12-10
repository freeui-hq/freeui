import { flawOf } from "./check"
import type { State } from "./types"

/** What a sentence calls the parts of a copy that it would not call by their own names. */
const NAMES: Record<string, string> = {
  today: "date",
  since: "first day",
  recurring: "bills",
  limits: "budgets",
  securities: "investments",
  holdings: "investments",
  read: "notifications",
  preferences: "settings",
}

/** Whether what each part says of the others is true: what is in an account has one, and every price has its day. */
function holdsTogether({ accounts, transactions, recurring, goals, cards, holdings, securities, prices }: State) {
  const isAccount = (id: string) => accounts.some((account) => account.id === id)
  return (
    [accounts, transactions, recurring, goals, cards].every((all) => new Set(all.map(({ id }) => id)).size === all.length) &&
    [...transactions, ...recurring, ...cards, ...holdings].every(({ account }) => isAccount(account)) &&
    recurring.every((item) => item.kind !== "transfer" || isAccount(item.to)) &&
    holdings.every(({ symbol }) => securities.some((security) => security.symbol === symbol)) &&
    Object.values(prices.closes).every((closes) => closes.length === prices.days.length)
  )
}

/** Reads back what "Download everything" wrote, or says what is wrong with it. Anyone may have opened the file since. */
export function readCopy(text: string, today: string): { copy: State; problem?: never } | { problem: string; copy?: never } {
  let found: unknown
  try {
    found = JSON.parse(text)
  } catch {}
  const flaw = flawOf(found)
  if (flaw === "state") return { problem: "That is not a file you downloaded here." }
  const part = flaw?.split(/\W/)[1] ?? ""
  if (flaw) return { problem: `There is something wrong with its ${NAMES[part] ?? part}, so none of it was used.` }

  const copy = found as State
  if (!holdsTogether(copy)) return { problem: "Some of it is missing, so none of it was used." }
  if (copy.since > today) return { problem: "It begins on a day that has not come yet." }
  return { copy }
}
