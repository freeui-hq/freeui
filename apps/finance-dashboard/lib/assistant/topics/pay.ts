import { nextPay, running } from "@/lib/finance/bills"
import { monthlyPay } from "@/lib/finance/planning"
import { inAndOut, isIncome } from "@/lib/finance/spending"
import type { Recurring, State } from "@/lib/finance/types"
import { until } from "@/lib/format"

import { aYear, dayName, within, type Period } from "../period"
import { list, lower, money, sentences } from "../say"
import type { Answer, Topic } from "../types"
import { BILLS } from "./bills"
import { amongTransactions, transactions, whenOf } from "./parts"

/* What comes in. */

/** "When do I get paid?", "What's my salary?" and "How much did I earn this year?" */
export const pay: Topic = {
  hears: (q) =>
    q.cues.has("pay") &&
    !(["spend", "list", "where"] as const).some((cue) => q.cues.has(cue)) &&
    // "How many times have I paid for that?" is not about being paid.
    (!q.cues.has("often") || q.cues.has("when") || / (get|got|been) paid /.test(q.words)),
  takes: ["periods", "stranger"],
  among: amongTransactions,
  answer(q, state) {
    const income = state.transactions.filter(isIncome)
    const salary = running(state).filter((item) => item.kind === "income")
    const [when] = q.periods
    const coming = nextPay(state)
    const soon =
      coming &&
      `${dayName(state, coming.due)}, ${until(coming.due, state.today)}: ${money(coming.amount)} from ${payer(coming.recurring)}.`
    const next = ["What do I have to pay before payday?", "How much did I earn this year?"]

    const paychecks = income.filter((t) => salary.some((item) => t.settles?.startsWith(`${item.id}:`)))
    const [last] = when ? within(paychecks, when) : paychecks
    const was = last && `${money(last.amount)} on ${dayName(state, last.date)}.`
    if (q.cues.has("last") || / last (pay|paycheck|salary) /.test(q.words)) {
      return {
        text: sentences(was ? `The last was ${was}` : "You have not been paid yet.", soon && `Next is ${soon}`),
        link: transactions({ category: "Income" }),
        next,
      }
    }
    if (/^ (did|have|has) /.test(q.words) && / (paid|pay|paycheck|salary|wages) /.test(q.words)) {
      return {
        text: sentences(was ? `Yes, ${was}` : when && when.to < state.today ? "No." : "Not yet.", soon && `Next is ${soon}`),
        link: transactions({ category: "Income", ...whenOf(state, when) }),
        next,
      }
    }
    const times = q.periods.filter(({ from }) => from <= state.today)
    if (/ bonus /.test(q.words)) return cameIn(state, times.length ? times : [aYear(state)])
    if (times.length && !q.cues.has("when")) return cameIn(state, times)
    if (q.cues.has("when") || / (payday|pay day|paycheck|next pay|paid next) /.test(q.words)) {
      return { text: soon ? `You are next paid on ${soon}` : "Nothing is due to come in.", link: BILLS, next }
    }
    if (!salary.length) return { text: "No pay is down to come every month.", link: BILLS, next }
    return {
      text: sentences(
        `${list(paying(salary))}${salary.length > 1 ? `, ${money(monthlyPay(state))} in all` : ""}.`,
        soon && `Next is ${soon}`
      ),
      link: BILLS,
      next: ["How much did I earn this year?", "How much did I save last month?"],
    }
  },
}

const payer = ({ merchant, name }: Recurring) => merchant ?? name

/** What comes from each in a month: "Fernhill pays you $2,650.00 twice a month", or "Salary brings you $2,650.00 a month". */
function paying(salary: Recurring[]) {
  return [...new Set(salary.map(payer))].map((name) => {
    const own = salary.filter((item) => payer(item) === name)
    const amounts = own.map(({ amount }) => money(amount))
    const isSame = new Set(amounts).size === 1
    const often = amounts.length === 1 ? "" : amounts.length === 2 ? " twice" : ` ${amounts.length} times`
    return `${name} ${own[0].merchant ? "pays" : "brings"} you ${isSame ? amounts[0] + often : list(amounts)} a month`
  })
}

function cameIn(state: State, times: Period[]): Answer {
  const found = times.map((when) => ({ says: when.says, ...inAndOut(within(state.transactions, when)) }))
  const [{ says, income, sources }] = found
  return {
    text:
      found.length > 1
        ? `${list(found.map((each) => `${money(each.income)} came in ${each.says}`))}.`
        : income
          ? sentences(
              `${money(income)} came in ${says}.`,
              sources.length > 1 &&
                `That is ${list(sources.map(({ label, amount }) => `${money(amount)} in ${lower(label)}`))}.`
            )
          : `Nothing has come in ${says}.`,
    link: transactions(found.length > 1 ? { category: "Income" } : whenOf(state, times[0])),
    next: ["How much did I save last month?", "When do I get paid?"],
  }
}
