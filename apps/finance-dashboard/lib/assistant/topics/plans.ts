import { upcomingBills } from "@/lib/finance/bills"
import { goalOutlook, goalTotals } from "@/lib/finance/goals"
import { cents, sum } from "@/lib/finance/money"
import { coversGoals, leftToSpend, monthlyAsked, progressOf, usualMonths } from "@/lib/finance/planning"
import { budgetsFor, hasLimit, isOver, thisMonth, type Budget } from "@/lib/finance/spending"
import type { Goal, State } from "@/lib/finance/types"
import { formatDate, formatMoney, formatPercent, outlookIn } from "@/lib/format"

import { dayName, monthIn, monthName } from "../period"
import { list, lower, money, sentences, some } from "../say"
import type { Answer, Question, Row, Topic } from "../types"
import { DESK, inChecking, noWholeMonth } from "./parts"
import { keptAMonth } from "./saving"

/* What the budgets leave, whether something can be afforded, and what savings are for. */

const ACCOUNTS = { label: "Accounts", href: "/accounts" }
const BUDGETS = { label: "Budgets", href: "/budgets" }
const GOALS = { label: "Goals", href: "/goals" }

// ─── Budgets ────────────────────────────────────────────────────────────────

const budgetRow = ({ category, spent, limit }: Budget & { limit: number }): Row => ({
  label: category,
  values: [`of ${formatMoney(limit)}`, formatMoney(spent)],
  bar: limit > 0 ? Math.min(1, spent / limit) : 1,
  category,
  alert: spent > limit,
})

/** "How much is left this month?", "What's left in my dining budget?" and "Did I go over budget last month?" */
export const budgets: Topic = {
  hears: (q) => (q.cues.has("left") || q.cues.has("budget")) && !q.accounts.length && !/ (cash|bank) /.test(q.words),
  takes: ["categories", "periods", "stranger"],
  among: { what: "budgets", names: (state) => Object.keys(state.limits) },
  answer(q, state) {
    const month = (q.periods[0] && monthIn(q.periods[0])) ?? thisMonth(state)
    const now = month === thisMonth(state)
    const during = now ? "this month" : `in ${monthName(state, month)}`
    const all = budgetsFor(state, month).filter(hasLimit)
    const link = now ? BUDGETS : { ...BUDGETS, href: `${BUDGETS.href}?month=${month}` }
    const next = [DESK, "What bills are coming up?"]

    if (q.categories.length) {
      const found = all.filter((budget) => q.categories.includes(budget.category))
      const said = found.map(({ category, spent, limit }) => {
        const left = cents(limit - spent)
        const budget = `your ${money(limit)} ${lower(category)} budget`
        return left < 0
          ? `You ${now ? "are" : "went"} ${money(-left)} over ${budget} ${during}.`
          : `You ${now ? "have" : "had"} ${money(left)} of ${budget} left ${during}.`
      })
      return {
        text: said.length ? said.join(" ") : `There is no budget for ${list(q.categories.map(lower))}.`,
        figure: found.length ? { kind: "rows", title: `Spent ${during}`, rows: found.map(budgetRow) } : undefined,
        link,
        next,
      }
    }

    if (!all.length) {
      return {
        text: "No category has a limit yet. Give one a limit, and I can say what is left of it.",
        link: BUDGETS,
        next: ["Where does my money go?", "What bills are coming up?"],
      }
    }
    const { limit, spent, setAside, left, days, perDay } = leftToSpend(state)
    const aside = setAside > 0 && `${money(setAside)} set aside for bills`
    const over = all.filter(isOver)
    const asksOver = / over /.test(q.words)
    const asksHow = asksOver || !now || / (overspen|within|inside|under|stick|stay|track|keep|kept)/.test(q.words)
    const fullest = [...all].sort((a, b) => b.spent / (b.limit || 1) - a.spent / (a.limit || 1)).slice(0, 5)
    return {
      text: asksHow
        ? sentences(
            asksOver && (over.length ? "Yes." : "No."),
            over.length
              ? `You ${now ? "are" : "went"} over on ${list(over.map((each) => `${lower(each.category)} by ${money(cents(each.spent - each.limit))}`))}.`
              : `Every category ${now ? "is" : "stayed"} inside its budget.`,
            now && left > 0 && `You have ${money(left)} left for the rest of the month.`
          )
        : left < 0
          ? `You are ${money(-left)} over what you planned for the month${aside ? `, with ${aside}` : ""}.`
          : `You have ${money(left)} left to spend this month, which is ${money(perDay)} a day for ${some(days, "day")}. So far you have spent ${money(spent)} of ${money(limit)}${aside ? `, with ${aside}` : ""}.`,
      figure: all.length ? { kind: "rows", title: `Spent ${during}`, rows: fullest.map(budgetRow) } : undefined,
      link,
      next,
    }
  },
}

// ─── Affording things ───────────────────────────────────────────────────────

/** "Can I afford a $400 desk?" */
export const afford: Topic = {
  // "How much can I spend?" is about what is left, and "Can I afford rent?" about the bill.
  hears: (q) =>
    !q.bill &&
    !/how much (can|could) i /.test(q.words) &&
    (q.amount !== null
      ? q.cues.has("afford") || / (ok|okay|fine|too much) /.test(q.words) || (q.cues.size === 0 && !q.goal)
      : / afford /.test(q.words) && !q.goal),
  takes: ["amount", "categories"],
  answer(q, state) {
    const price = q.amount
    const { left } = leftToSpend(state)
    const isPlanned = Object.keys(state.limits).length > 0
    const next = ["How much is left this month?", "What bills are coming up?"]
    if (!price) {
      return {
        text: `That depends on how much it is. ${isPlanned ? `You have ${money(left)} left to spend this month, so ask` : "Ask"} me again with the price.`,
        link: BUDGETS,
        next: [DESK, ...next],
      }
    }
    if (q.cues.has("rate")) return affordMonthly(price, state)

    const coming = upcomingBills(state)
    const by = coming.at(-1)?.due ?? state.today
    const checking = inChecking(state, coming)
    if (!checking) return { text: "You have no checking account here to pay it from.", link: ACCOUNTS, next }
    const { holds, takes, leaves } = checking
    const rest = cents(leaves - price)
    const afterwards = `Once every bill due by ${dayName(state, by)} is paid, checking would still hold ${money(rest)}.`
    const budget = budgetsFor(state, thisMonth(state))
      .filter(hasLimit)
      .find(({ category }) => category === q.categories[0])
    const over = budget ? cents(budget.spent + price - budget.limit) : 0
    const verdict = () => {
      if (rest < 0) {
        const { unassigned } = goalTotals(state)
        return sentences(
          `No. Once every bill due by ${dayName(state, by)} is paid, you would be ${money(-rest)} short.`,
          unassigned > 0 &&
            unassigned < -rest &&
            `Savings could not cover it either: your goals have claimed all but ${money(unassigned)}.`
        )
      }
      if (!isPlanned) return `Yes. ${afterwards}`
      if (price > left)
        return `You have the money, but it is ${money(cents(price - Math.max(0, left)))} more than your budgets leave this month. ${afterwards}`
      if (budget && over > 0)
        return `Yes, but it would take ${lower(budget.category)} ${money(over)} over its ${money(budget.limit)} budget. ${afterwards}`
      return `Yes. It fits in the ${money(left)} your budgets leave this month. ${afterwards}`
    }
    return {
      // "Would that be too much?" turns a yes into a no, so it goes without.
      text: / too much /.test(q.words) ? verdict().replace(/^(Yes|No)\. /, "") : verdict(),
      figure: {
        kind: "rows",
        title: "How it works out",
        rows: [
          { label: "In checking now", values: [formatMoney(holds)] },
          { label: `Bills to ${formatDate(by)}`, values: [formatMoney(-takes)] },
          { label: "This purchase", values: [formatMoney(-price)] },
          {
            label: rest < 0 ? "Short by" : "Left over",
            values: [formatMoney(Math.abs(rest))],
            alert: rest < 0,
            total: true,
          },
        ],
      },
      link: BUDGETS,
      next,
    }
  },
}

/** Something to pay every month has to come out of what is usually kept, which the goals have a claim on. */
function affordMonthly(price: number, state: State): Answer {
  if (!usualMonths(state).length) return noWholeMonth(state)
  const kept = keptAMonth(state)
  const goals = monthlyAsked(state.goals)
  const free = cents(kept - goals)
  return {
    text: sentences(
      price <= free ? "Yes." : price <= kept ? "Only by saving less." : "No.",
      kept < 0
        ? `About ${money(-kept)} a month more goes out than comes in.`
        : `You keep about ${money(kept)} a month${goals > 0 ? `, and your goals take ${money(goals)} of it` : ""}.`,
      `${money(price)} a month is ${money(price * 12)} a year.`
    ),
    link: BUDGETS,
    next: ["How are my goals doing?", "Where does my money go?"],
  }
}

// ─── Goals ──────────────────────────────────────────────────────────────────

const goalRow = (goal: Goal, state: State): Row => {
  const progress = progressOf(goal)
  return { label: goal.name, note: outlookIn(goal, state), values: [formatPercent(progress)], bar: progress }
}

/** "When will I reach my Lisbon goal?", "How are my goals doing?" and "What if I saved $500 a month for the bike?" */
export const goals: Topic = {
  hears: (q) => q.cues.has("goal") || q.goal !== null,
  takes: ["goal", "amount", "stranger"],
  among: { what: "goals", names: (state) => state.goals.map((goal) => goal.name) },
  answer(q, state) {
    const [first, ...others] = state.goals
    const goal = q.goal ?? (others.length ? null : first)
    if (goal) return oneGoal(state, goal, q)
    if (!first)
      return {
        text: "You have no goals yet. A goal sets part of your savings aside for something.",
        link: GOALS,
        next: ["How much is in my savings?"],
      }
    return allGoals(state)
  },
}

function oneGoal(state: State, goal: Goal, q: Question): Answer {
  const { today, goals } = state
  const { left, reachedBy, isFar, onTrack, needed } = goalOutlook(goal, today)
  const arrives = reachedBy && formatDate(reachedBy, "monthYear")
  const isYesOrNo = /^ (am|is|will|are) /.test(q.words) && goal.by !== undefined
  const says = () => {
    if (left === 0) return `${goal.name} is there: all ${money(goal.target)} of it.`
    if (q.amount && (q.cues.has("rate") || / (if|about) /.test(q.words))) {
      const monthly = / (more|extra|another) /.test(q.words) ? cents(goal.monthly + q.amount) : q.amount
      const instead = goalOutlook({ ...goal, monthly }, today).reachedBy
      const when = instead ? `get there in ${formatDate(instead, "monthYear")}` : "take more than a hundred years"
      return `${goal.name} would ${when} at ${money(monthly)} a month${arrives && instead !== reachedBy ? `, rather than in ${arrives}` : ""}.`
    }
    return sentences(
      isYesOrNo && (!onTrack ? "No." : coversGoals(state) ? "Yes." : "If you save for it."),
      `${goal.name} has ${money(goal.saved)} of ${money(goal.target)}, with ${money(left)} to go.`,
      arrives
        ? `At ${money(goal.monthly)} a month it gets there in ${arrives}${goal.by && onTrack ? ", in time" : ""}.`
        : isFar
          ? `At ${money(goal.monthly)} a month it takes more than a hundred years.`
          : "Nothing is set aside for it each month, so it stays there.",
      goal.by && !onTrack && `To make ${formatDate(goal.by, "monthYear")} it needs ${money(needed)} a month.`
    )
  }
  return {
    text: says(),
    figure: { kind: "rows", title: "How far it has come", rows: [goalRow(goal, state)] },
    link: GOALS,
    next: [goals.length > 1 ? "How are my goals doing?" : "How much is left this month?", "How much did I save last month?"],
  }
}

function allGoals(state: State): Answer {
  const { saved, unassigned } = goalTotals(state)
  const outlooks = state.goals.map((goal) => ({ ...goal, ...goalOutlook(goal, state.today) }))
  // One that nothing is set aside for is not on its way, and one with no date to be there by is never late.
  const idle = outlooks.filter(({ left, monthly }) => left > 0 && monthly === 0)
  const late = outlooks.filter(({ by, monthly, onTrack }) => by && monthly > 0 && !onTrack)
  const names = (goals: Goal[]) => list(goals.map(({ name }) => name))
  return {
    text: sentences(
      `Your goals hold ${money(saved)} of the ${money(sum(state.goals.map((goal) => goal.target)))} you are after.`,
      late.length > 0 && `${names(late)} ${late.length === 1 ? "is" : "are"} running late.`,
      idle.length > 0 && `Nothing is set aside each month for ${names(idle)}.`,
      !coversGoals(state)
        ? "Less goes into savings each month than they ask for."
        : outlooks.every(({ onTrack }) => onTrack) && "All of them are on track.",
      unassigned > 0 && `${money(unassigned)} of your savings has no goal yet.`,
      unassigned < 0 && `They hold ${money(-unassigned)} more than there is in savings.`
    ),
    figure: { kind: "rows", title: "Your goals", rows: state.goals.map((goal) => goalRow(goal, state)) },
    link: GOALS,
    next: ["How much did I save last month?", "How much is in my savings?"],
  }
}
