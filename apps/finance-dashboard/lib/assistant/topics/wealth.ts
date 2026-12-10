import { TODAY } from "@/lib/config"
import { attention } from "@/lib/finance/attention"
import {
  accountOf,
  accounts,
  balanceOn,
  cashOn,
  lastDays,
  netWorthHistory,
  netWorthOn,
  owedOn,
  weekly,
} from "@/lib/finance/balances"
import { occurrences } from "@/lib/finance/bills"
import { addDays, daysBetween, sameDay } from "@/lib/finance/dates"
import { dayChange, investedOn, positions, priceHistory, priceOf, securityOf } from "@/lib/finance/investments"
import { cents, changeBetween, sum } from "@/lib/finance/money"
import { leftToSpend } from "@/lib/finance/spending"
import type { State } from "@/lib/finance/types"
import { formatChange, formatMoney, formatPercent } from "@/lib/format"

import { aYear, dayName, monthIn, monthName, within, type Period } from "../period"
import { bold, list, money, moneyAnd, sentences, some, upOrDown, whole } from "../say"
import type { Answer, Question, Topic } from "../types"
import { accountCalled } from "./parts"

/* What there is: accounts, cards, investments, and what it all comes to. */

const ACCOUNTS = { label: "Accounts", href: "/accounts" }
const INVESTMENTS = { label: "Investments", href: "/investments" }

/** "At the end of June" or "On Saturday, December 5", for a time that is over. */
function endOf(when: Period) {
  const month = monthIn(when)
  return month ? `At the end of ${monthName(month)}` : `On ${dayName(when.to)}`
}

const isAhead = (words: string) => / will /.test(words) && "I cannot see ahead."

/** A time that is over, if that is what the question is about. */
const past = (when: Period | undefined) => (when && when.to < TODAY ? when : undefined)

// ─── Accounts ───────────────────────────────────────────────────────────────

/** Net worth over the past six months, in the points the overview draws and counts. */
const halfYear = (state: State) =>
  weekly(lastDays(netWorthHistory(state.transactions), daysBetween(sameDay(TODAY, -6), TODAY)))

/** "What's my net worth?" and "How has it changed this year?" */
export const worth: Topic = {
  hears: (q) => q.cues.has("worth") && q.account === null,
  takes: ["periods"],
  answer(q, state) {
    const when = q.periods.find(({ from }) => from <= TODAY)
    const now = netWorthOn(state.transactions)
    const ahead = q.periods.length > 0 && !when && "I cannot see ahead."
    const next = ["How are my investments doing?", "How much did I save last month?"]
    const over = past(when)
    if (over && !q.cues.has("change") && (monthIn(over) || over.from === over.to)) {
      return {
        text: `${endOf(over)} your net worth was ${money(netWorthOn(state.transactions, over.to))}. Now it is ${money(now)}.`,
        link: ACCOUNTS,
        next,
      }
    }
    const points = when
      ? netWorthHistory(state.transactions).filter(({ date }) => date >= addDays(when.from, -1) && date <= when.to)
      : halfYear(state)
    const [from, to] = [points[0]?.value ?? now, points.at(-1)?.value ?? now]
    const change = cents(to - from)
    const went =
      change === 0
        ? "no different"
        : `${change > 0 ? "up" : "down"} ${moneyAnd(Math.abs(change), Math.abs(changeBetween(from, to)))}`
    return {
      text: over
        ? `Your net worth went ${went} ${over.says}, to ${money(to)}. Now it is ${money(now)}.`
        : sentences(ahead, `Your net worth is ${money(now)}, ${went} ${when?.says ?? "in the past six months"}.`),
      figure: { kind: "line", title: "Net worth", points: points.length > 60 ? weekly(points) : points },
      link: ACCOUNTS,
      next,
    }
  },
}

/** "How much is in my savings?", "What do I owe on my card?" and "How much money do I have?" */
export const balances: Topic = {
  hears: (q) =>
    !q.cues.has("spend") &&
    // What other people owe, and the numbers of accounts, are not written down anywhere.
    !/ owes? (me|us) | numbers? /.test(q.words) &&
    (q.account !== null ||
      ((q.cues.has("account") || q.cues.has("owe")) && !q.categories.length && !q.merchants.length)),
  takes: ["account", "periods", "stranger"],
  among: { what: "accounts", names: () => accounts.map((account) => account.name) },
  answer(q, state) {
    const id = q.account ?? (q.cues.has("owe") ? "card" : null)
    if (id) return oneAccount(id, q, state)
    const { transactions } = state
    const over = past(q.periods[0])
    const date = over?.to
    const cash = accounts.filter(({ kind }) => kind === "checking" || kind === "savings")
    return {
      text: sentences(
        isAhead(q.words),
        `${over ? `${endOf(over)} you had` : "You have"} ${money(cashOn(transactions, date))} in cash: ${list(cash.map(({ id }) => `${money(balanceOn(transactions, id, date))} in ${accountCalled(id)}`))}.`,
        `With your investments, and less what the card ${over ? "owed, it all came" : "owes, it all comes"} to ${money(netWorthOn(transactions, date))}.`
      ),
      figure: {
        kind: "rows",
        title: "Your accounts",
        rows: accounts.map(({ id, name }) => ({
          label: name,
          values: [formatMoney(balanceOn(transactions, id, date))],
        })),
      },
      link: ACCOUNTS,
      next: ["What's my net worth?", "What do I owe on my card?"],
    }
  },
}

function oneAccount(id: string, { words, periods }: Question, { transactions }: State): Answer {
  const account = accountOf(id)!
  const when = periods[0] ?? (/ (moved|transfers?|transferred|put|sent) /.test(words) ? aYear() : undefined)
  const over = past(when)
  const link = { label: account.name, href: `/accounts/${id}` }

  if (account.kind === "credit") {
    const owed = owedOn(transactions, over?.to)
    const payment = occurrences(transactions).find((bill) => bill.recurring.id === "card" && bill.status !== "paid")
    return {
      text: over
        ? `${endOf(over)} the ${account.name} owed ${money(owed)}.`
        : sentences(
            `The ${account.name} owes ${money(owed)}${account.limit ? `, which leaves ${money(cents(account.limit - owed))} of its ${whole(account.limit)} limit` : ""}.`,
            payment && `It is paid in full from ${accountCalled(payment.recurring.account)} on ${dayName(payment.due)}.`
          ),
      link,
      next: ["How much did I spend on my card last month?", "What bills are coming up?"],
    }
  }

  const balance = balanceOn(transactions, id, over?.to)
  const moved = when ? within(transactions, when).filter((t) => t.account === id) : []
  const flow = (way: 1 | -1) => money(sum(moved.map((t) => Math.max(0, t.amount * way))))
  return {
    text: sentences(
      isAhead(words),
      over ? `${endOf(over)} ${accountCalled(id)} held ${money(balance)}.` : `${account.name} holds ${money(balance)}.`,
      !over && account.rate !== undefined && `It pays ${bold(`${cents(account.rate * 100)}%`)} a year.`,
      when && moved.length > 0 && `${flow(1)} went in and ${flow(-1)} came out ${when.says}.`
    ),
    link,
    next: ["What's my net worth?", id === "savings" ? "How are my goals doing?" : "What bills are coming up?"],
  }
}

/** "Is my debit card frozen?" and "When does my card expire?" */
export const cards: Topic = {
  hears: (q) => q.cues.has("card"),
  answer(q, state) {
    const kind = ["debit", "credit"].find((each) => q.words.includes(` ${each} `))
    const found = state.cards.filter((card) => !kind || card.kind === kind)
    const frozen = found.filter((card) => card.frozen)
    const link = { label: "Cards", href: "/cards" }
    const next = ["How much did I spend on my card last month?", "Is anything overdue?"]
    const called = (card: State["cards"][number]) => `${card.name}, ending in ${bold(card.last4)},`
    if (/ expires? /.test(q.words))
      return {
        text: found.map((card) => `${called(card)} runs to ${card.expires}.`).join(" ") || "You have no cards here.",
        link,
        next,
      }
    if (/ (lost|stolen) /.test(q.words))
      return {
        text: "Freeze it on the cards page, where you can also report it lost. That stops anyone paying with it.",
        link,
        next,
      }
    return {
      text: frozen.length
        ? `Yes. ${frozen.map((card) => `${called(card)} is frozen.`).join(" ")}`
        : "No, it is not frozen.",
      link,
      next,
    }
  },
}

// ─── Investments ────────────────────────────────────────────────────────────

/** "How are my investments doing?" and "How is Kite doing?" */
export const investments: Topic = {
  hears: (q) =>
    (q.cues.has("invest") && !q.cues.has("spend") && (q.security !== null || !q.merchants.length)) ||
    // Fernhill is somewhere to own shares of, and to be paid by.
    (q.security !== null &&
      !/ (pays?|paid) (me|us) | (salary|wages|paycheck|bonus) /.test(q.words) &&
      !(q.cues.has("spend") && q.merchants.length)),
  takes: ["security", "periods", "stranger"],
  among: { what: "investments", names: () => positions().map((position) => position.name) },
  answer(q) {
    if (q.security) return oneInvestment(q.security.symbol, q.periods[0])
    const ranked = positions().sort((a, b) => b.gainPercent - a.gainPercent)
    const [best, worst] = [ranked[0], ranked[ranked.length - 1]]
    const gain = sum(ranked.map((position) => position.gain))
    const cost = sum(ranked.map((position) => position.cost))
    const when = q.periods.find(({ from }) => from <= TODAY)
    const change = when && cents(investedOn(when.to) - investedOn(addDays(when.from, -1)))
    return {
      text: sentences(
        `Your investments are worth ${money(investedOn())}, ${moneyAnd(Math.abs(gain), Math.abs(gain) / cost)} ${gain < 0 ? "less" : "more"} than they cost.`,
        change !== undefined &&
          `They ${when && when.to < TODAY ? "went" : "are"} ${change < 0 ? "down" : "up"} ${money(Math.abs(change))} ${when?.says}.`,
        `${best.name} has done best, ${upOrDown(best.gainPercent)}, and ${worst.name} worst, ${upOrDown(worst.gainPercent)}.`
      ),
      figure: {
        kind: "rows",
        title: "What you own",
        heads: ["Gain", "Value"],
        rows: ranked.map(({ name, gainPercent, value }) => ({
          label: name,
          values: [formatChange(gainPercent), formatMoney(value)],
        })),
      },
      link: INVESTMENTS,
      next: [`How is ${best.name} doing?`, "What's my net worth?"],
    }
  },
}

function oneInvestment(symbol: string, when: Period | undefined): Answer {
  const { name, about } = securityOf(symbol)!
  const owned = positions().find((position) => position.symbol === symbol)
  const history = priceHistory(symbol)
  const closeBy = (date: string) => history.findLast((point) => point.date <= date)?.value ?? history[0].value
  const price =
    when && when.from < TODAY
      ? `A share went ${upOrDown(changeBetween(closeBy(addDays(when.from, -1)), closeBy(when.to)))} ${when.says}, and closed at ${money(priceOf(symbol))} today.`
      : `A share closed at ${money(priceOf(symbol))} today, ${upOrDown(dayChange(symbol))}.`
  return {
    text: owned
      ? sentences(
          `Your ${bold(some(owned.shares, "share"))} of ${name} are worth ${money(owned.value)}, ${moneyAnd(Math.abs(owned.gain), Math.abs(owned.gainPercent))} ${owned.gain < 0 ? "less" : "more"} than you paid.`,
          `That is ${bold(formatPercent(owned.weight))} of your portfolio.`,
          price
        )
      : `You do not own any ${name}. ${about} ${price}`,
    figure: { kind: "line", title: `${name}, a share`, points: weekly(history) },
    link: { label: name, href: `/investments/${symbol.toLowerCase()}` },
    next: ["How are my investments doing?", "What's my net worth?"],
  }
}

/** "Should I sell Lumio?" */
export const advice: Topic = {
  hears: (q) => q.cues.has("advice") && q.amount === null && q.goal === null,
  takes: ["security"],
  answer(q, state) {
    const answer = investments.answer(q, state)
    return { ...answer, text: `I cannot give advice on what to buy or sell, only say how things stand. ${answer.text}` }
  },
}

// ─── The whole of it ────────────────────────────────────────────────────────

/** "How am I doing?" */
export const status: Topic = {
  hears: (q) => q.cues.has("status") && !past(q.periods[0]),
  answer(_, state) {
    const { left, perDay } = leftToSpend(state)
    const now = netWorthOn(state.transactions)
    const then = halfYear(state)[0]?.value ?? now
    const [first] = attention(state)
    const need = () => {
      switch (first?.kind) {
        case "overdue":
          return `${first.bill.recurring.name} is overdue, for ${money(first.bill.amount)}.`
        case "over-budget":
          return `${first.category} is over its budget.`
        case "unassigned":
          return `${money(first.amount)} of your savings has no goal yet.`
        default:
          return "Nothing needs you right now."
      }
    }
    return {
      text: sentences(
        left < 0
          ? `You have spent ${money(-left)} more than you planned for the month.`
          : `You have ${money(left)} left to spend this month, ${money(perDay)} a day.`,
        `Your net worth is ${money(now)}, ${upOrDown(changeBetween(then, now))} in six months.`,
        need()
      ),
      link: { label: "Overview", href: "/" },
      next: ["What bills are coming up?", "How are my goals doing?"],
    }
  },
}
