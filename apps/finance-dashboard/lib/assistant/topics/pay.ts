import { TODAY } from "@/lib/config"
import { nextPayday } from "@/lib/finance/bills"
import { sum } from "@/lib/finance/money"
import { payday, recurring } from "@/lib/finance/sample/ledger"
import { isIncome } from "@/lib/finance/spending"
import type { Transaction } from "@/lib/finance/types"
import { until } from "@/lib/format"

import { aYear, dayName, within, type Period } from "../period"
import { list, lower, money, sentences, some } from "../say"
import type { Answer, Topic } from "../types"
import { BILLS } from "./bills"
import { REPORTS, TRANSACTIONS } from "./parts"

/* What comes in. */

/** "When do I get paid?", "What's my salary?" and "How much did I earn this year?" */
export const pay: Topic = {
  hears: (q) =>
    q.cues.has("pay") &&
    !(["spend", "list", "where"] as const).some((cue) => q.cues.has(cue)) &&
    // "How many times have I paid for that?" is not about being paid.
    (!q.cues.has("often") || q.cues.has("when") || / (get|got|been) paid /.test(q.words)),
  takes: ["periods"],
  answer(q, state) {
    const income = state.transactions.filter(isIncome)
    const salary = recurring.filter((item) => item.kind === "income")
    const [when] = q.periods
    const date = nextPayday()
    const coming = recurring.find((item) => item.id === payday(date))
    const soon = coming && `${dayName(date)}, ${until(date)}: ${money(coming.amount)} from ${coming.merchant}.`
    const next = ["What do I have to pay before payday?", "How much did I earn this year?"]

    const paychecks = income.filter((t) => salary.some((item) => t.settles?.startsWith(`${item.id}:`)))
    const [last] = when ? within(paychecks, when) : paychecks
    const was = last && `${money(last.amount)} on ${dayName(last.date)}.`
    if (q.cues.has("last") || / last (pay|paycheck|salary) /.test(q.words)) {
      return {
        text: sentences(was ? `The last was ${was}` : "You have not been paid yet.", soon && `Next is ${soon}`),
        link: TRANSACTIONS,
        next,
      }
    }
    if (/^ (did|have|has) /.test(q.words) && / (paid|pay|paycheck|salary|wages) /.test(q.words)) {
      return {
        text: sentences(was ? `Yes, ${was}` : when && when.to < TODAY ? "No." : "Not yet.", soon && `Next is ${soon}`),
        link: TRANSACTIONS,
        next,
      }
    }
    if (/ bonus /.test(q.words)) return earned(income, when ?? aYear())
    if (when && when.from <= TODAY && !q.cues.has("when")) return earned(income, when)
    if (q.cues.has("when") || / (payday|pay day|paycheck|next pay|paid next) /.test(q.words)) {
      return { text: soon ? `You are next paid on ${soon}` : "Nothing is due to come in.", link: BILLS, next }
    }
    return {
      text: sentences(
        `${salary[0]?.merchant} pays you ${money(salary[0]?.amount ?? 0)} ${salary.length === 2 ? "twice" : some(salary.length, "time")} a month, ${money(sum(salary.map((item) => item.amount)))} in all.`,
        soon && `Next is ${soon}`
      ),
      link: BILLS,
      next: ["How much did I earn this year?", "How much did I save last month?"],
    }
  },
}

function earned(income: Transaction[], when: Period): Answer {
  const found = within(income, when)
  const sources = [...new Set(found.map((t) => t.description))]
    .map((name) => ({ name, amount: sum(found.filter((t) => t.description === name).map((t) => t.amount)) }))
    .sort((a, b) => b.amount - a.amount)
  return {
    text: found.length
      ? sentences(
          `You earned ${money(sum(found.map((t) => t.amount)))} ${when.says}.`,
          sources.length > 1 &&
            `That is ${list(sources.map(({ name, amount }) => `${money(amount)} in ${lower(name)}`))}.`
        )
      : `Nothing has come in ${when.says}.`,
    link: REPORTS,
    next: ["How much did I save last month?", "When do I get paid?"],
  }
}
