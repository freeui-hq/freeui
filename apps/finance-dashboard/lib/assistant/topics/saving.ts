import { TODAY } from "@/lib/config"
import { accounts } from "@/lib/finance/balances"
import { cents, sum } from "@/lib/finance/money"
import { cashFlow, earnedIn, isIncome, spentIn, THIS_MONTH } from "@/lib/finance/spending"
import type { State } from "@/lib/finance/types"

import { aYear, monthIn, monthName, monthsIn, within } from "../period"
import { bold, list, money, moneyAnd, sentences, some } from "../say"
import type { Question, Topic } from "../types"
import { REPORTS } from "./parts"

/* What is kept of what comes in, and what it earns. */

/** What every whole month left, oldest first. */
const keptByMonth = ({ transactions }: State) =>
  cashFlow(transactions).map(({ month, income, spending }) => ({ month, income, left: cents(income - spending) }))

/** What an average month of the last six leaves. */
export function keptAMonth(state: State) {
  const months = keptByMonth(state).slice(-6)
  return cents(sum(months.map(({ left }) => left)) / Math.max(1, months.length))
}

/** "How much did I save last month?", "What's my savings rate?" and "Do I spend more than I earn?" */
export const kept: Topic = {
  hears: (q) =>
    (q.cues.has("keep") &&
      !q.cues.has("trim") &&
      (q.account !== "savings" || / rate /.test(q.words)) &&
      (!/ will /.test(q.words) || q.amount !== null)) ||
    (q.cues.has("pay") && q.cues.has("spend") && q.cues.has("compare")),
  takes: ["periods"],
  answer(q, state) {
    const all = keptByMonth(state)
    const { text, about = [] } = howMuch(q, state)
    const isRecent = about.every((each) => all.slice(-6).some(({ month }) => month === each))
    return {
      text,
      figure: about.length
        ? {
            kind: "months",
            title: "Kept by month",
            months: all
              .slice(isRecent ? -6 : -12)
              .map(({ month, left }) => ({ month, value: left, marked: about.length < 3 && about.includes(month) })),
          }
        : undefined,
      link: REPORTS,
      next: ["Where does my money go?", "How are my goals doing?"],
    }
  },
}

/** What to say of what was kept, and the months that is about. */
function howMuch(q: Question, state: State): { text: string; about?: string[] } {
  const all = keptByMonth(state)
  const [when] = q.periods

  const average = keptAMonth(state)
  if (q.amount && q.cues.has("when") && average > 0) {
    return {
      text: `You keep about ${money(average)} a month, so ${money(q.amount)} would take about ${some(Math.ceil(q.amount / average), "month")}.`,
    }
  }

  const ranked = [...all].sort((a, b) => b.left - a.left)
  const [best, worst] = [ranked[0], ranked[ranked.length - 1]]
  if (best && (q.cues.has("most") || / (best|worst) /.test(q.words))) {
    return {
      text: `You kept the most in ${monthName(best.month)}, ${money(best.left)}, and the least in ${monthName(worst.month)}, ${money(worst.left)}.`,
      about: [best.month],
    }
  }

  const named = all.filter(({ month }) => q.periods.some((period) => monthIn(period) === month))
  if (named.length > 1) {
    return {
      text: `You kept ${list(named.map(({ month, left }) => `${money(left)} in ${monthName(month)}`))}.`,
      about: named.map(({ month }) => month),
    }
  }

  if (when && monthIn(when) === THIS_MONTH) {
    const [came, went] = [earnedIn(state.transactions, THIS_MONTH), spentIn(state.transactions, THIS_MONTH)]
    return { text: `So far this month ${money(came)} has come in and ${money(went)} has gone out.` }
  }

  const isRate = q.cues.has("usual") || q.cues.has("rate") || q.cues.has("compare") || / rate /.test(q.words)
  const months = when ? all.filter(({ month }) => monthsIn(when).includes(month)) : all.slice(isRate ? -6 : -1)
  if (!months.length) return { text: "There is no whole month to go by." }
  const came = sum(months.map(({ income }) => income))
  const left = sum(months.map((month) => month.left))
  const during =
    when?.says ?? (months.length === 1 ? `in ${monthName(months[0].month)}` : `in the last ${months.length} months`)
  return {
    text: sentences(
      q.cues.has("spend") && (left < 0 ? "Yes." : "No."),
      left < 0
        ? `You spent ${money(-left)} more than you earned ${during}.`
        : `You kept ${moneyAnd(left, came ? left / came : 0)} of the ${money(came)} you earned ${during}.`
    ),
    about: months.map(({ month }) => month),
  }
}

/** "How much interest have I earned this year?" */
export const interest: Topic = {
  hears: (q) => q.cues.has("interest") && q.account !== "card",
  takes: ["periods"],
  answer(q, state) {
    const when = q.periods[0] ?? aYear()
    const savings = accounts.find((account) => account.kind === "savings")!
    const found = within(state.transactions, when).filter((t) => isIncome(t) && t.account === savings.id)
    const earned = `Your savings ${when.to >= TODAY ? "have earned" : "earned"} ${money(sum(found.map((t) => t.amount)))} in interest ${when.says}.`
    return {
      text: `${when.from > TODAY ? "I cannot see ahead, but your savings" : `${earned} They`} pay ${bold(`${cents((savings.rate ?? 0) * 100)}%`)} a year.`,
      link: { label: savings.name, href: `/accounts/${savings.id}` },
      next: ["How much is in my savings?", "How are my goals doing?"],
    }
  },
}
