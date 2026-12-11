import { isInterest } from "@/lib/finance/accounts"
import { accountsOf } from "@/lib/finance/balances"
import { firstDay, lastDay } from "@/lib/finance/dates"
import { cents, sum } from "@/lib/finance/money"
import { usualMonths } from "@/lib/finance/planning"
import { totalsIn } from "@/lib/finance/reports"
import { cashFlow, thisMonth } from "@/lib/finance/spending"
import type { State } from "@/lib/finance/types"
import { formatRate } from "@/lib/format"
import { accountHref } from "@/lib/paths"

import { aYear, monthIn, monthName, within } from "../period"
import { bold, list, money, moneyAnd, sentences, some } from "../say"
import type { Question, Topic } from "../types"
import { amongAccounts, amongTransactions, isAbout, REPORTS } from "./parts"
import { starters } from "./talk"

/* What is kept of what comes in, and what it earns. */

/** What every whole month left, oldest first. */
const keptByMonth = (state: State) =>
  cashFlow(state).map(({ month, income, spending }) => ({ month, left: cents(income - spending) }))

/** What a month usually leaves. */
export function keptAMonth(state: State) {
  const usual = usualMonths(state)
  const months = keptByMonth(state).filter(({ month }) => usual.includes(month))
  return cents(sum(months.map(({ left }) => left)) / Math.max(1, months.length))
}

/** "How much did I save last month?", "What's my savings rate?" and "Do I spend more than I earn?" */
export const kept: Topic = {
  hears: (q) =>
    (q.cues.has("keep") &&
      !q.cues.has("trim") &&
      (!isAbout(q, "savings") || / rate /.test(q.words)) &&
      (!/ will /.test(q.words) || q.amount !== null)) ||
    (q.cues.has("pay") && q.cues.has("spend") && q.cues.has("compare")),
  takes: ["periods", "stranger"],
  among: amongTransactions,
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
      text: `You kept the most in ${monthName(state, best.month)}, ${money(best.left)}, and the least in ${monthName(state, worst.month)}, ${money(worst.left)}.`,
      about: [best.month],
    }
  }

  const named = all.filter(({ month }) => q.periods.some((period) => monthIn(period) === month))
  if (named.length > 1) {
    return {
      text: `You kept ${list(named.map(({ month, left }) => `${money(left)} in ${monthName(state, month)}`))}.`,
      about: named.map(({ month }) => month),
    }
  }

  if (when && when.from > state.today) return { text: "I cannot see ahead." }

  if (when && monthIn(when) === thisMonth(state)) {
    const { income, spending } = totalsIn(state.transactions, when)
    return { text: `So far this month ${money(income)} has come in and ${money(spending)} has gone out.` }
  }

  // A time that is given is gone by to the day. Otherwise it is by whole months.
  const isRate = q.cues.has("usual") || q.cues.has("rate") || q.cues.has("compare") || / rate /.test(q.words)
  const recent = all.slice(isRate ? -6 : -1).map(({ month }) => month)
  if (!when && !recent.length) return { text: "There is no whole month to go by." }
  const { from, to } = when ?? { from: firstDay(recent[0]), to: lastDay(recent[recent.length - 1]) }
  const during =
    when?.says ?? (recent.length === 1 ? `in ${monthName(state, recent[0])}` : `in the last ${recent.length} months`)
  const { income, spending, kept } = totalsIn(state.transactions, { from, to })
  if (!income && !spending) return { text: `Nothing came in or went out ${during}.` }
  return {
    text: sentences(
      q.cues.has("spend") && (kept < 0 ? "Yes." : "No."),
      kept < 0
        ? `You spent ${money(-kept)} more than you earned ${during}.`
        : `You kept ${moneyAnd(kept, income ? kept / income : 0)} of the ${money(income)} you earned ${during}.`
    ),
    about: all.map(({ month }) => month).filter((month) => firstDay(month) >= from && lastDay(month) <= to),
  }
}

/** "How much interest have I earned this year?" */
export const interest: Topic = {
  hears: (q) => q.cues.has("interest") && !isAbout(q, "credit"),
  takes: ["periods", "stranger"],
  among: amongAccounts,
  answer(q, state) {
    const when = q.periods[0] ?? aYear(state)
    const all = accountsOf(state, "savings")
    const [savings] = all
    if (!savings) return { text: "You have no savings account to earn it.", next: starters(state).slice(1, 3) }
    const found = within(state.transactions, when).filter((t) => isInterest(t) && all.some(({ id }) => id === t.account))
    const earned = `Your savings ${when.to >= state.today ? "have earned" : "earned"} ${money(sum(found.map((t) => t.amount)))} in interest ${when.says}.`
    const pays = savings.rate && all.length === 1 ? `pay ${bold(formatRate(savings.rate))} a year.` : null
    return {
      text:
        when.from > state.today
          ? `I cannot see ahead${pays ? `, but your savings ${pays}` : "."}`
          : sentences(earned, pays && `They ${pays}`),
      link: { label: savings.name, href: accountHref(savings.id) },
      next: ["How much is in my savings?", "How are my goals doing?"],
    }
  },
}
