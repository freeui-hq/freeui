import { cardPayment, movedBy } from "@/lib/finance/accounts"
import { attention } from "@/lib/finance/attention"
import {
  accountsOf,
  balanceOn,
  cashOn,
  inCreditOn,
  lastDays,
  netWorthHistory,
  netWorthOn,
  owedOn,
  weekly,
} from "@/lib/finance/balances"
import { addDays, daysBetween, sameDay } from "@/lib/finance/dates"
import { dayChange, investedOn, priceHistory, priceOf, securityOf } from "@/lib/finance/investments"
import { cents, changeBetween, hasPercent, sum } from "@/lib/finance/money"
import { leftToSpend } from "@/lib/finance/planning"
import { portfolioOn, positions } from "@/lib/finance/portfolio"
import type { Account, State } from "@/lib/finance/types"
import { leastRange } from "@/lib/finance/waterline"
import { formatChange, formatFineChange, formatMoney, formatPercent, formatRate, inThePast } from "@/lib/format"
import { accountHref } from "@/lib/paths"

import { aYear, dayName, monthIn, monthName, within, type Period } from "../period"
import { ACCOUNT_WORDS } from "../question"
import { bold, capital, list, lower, money, moneyAnd, sentences, some, upOrDown } from "../say"
import type { Answer, Question, Topic } from "../types"
import { accountCalled, amongAccounts, isNarrow, outOfSight, partlyInSight } from "./parts"
import { unknown } from "./talk"

/* What there is: accounts, cards, investments, and what it all comes to. */

const ACCOUNTS = { label: "Accounts", href: "/accounts" }
const INVESTMENTS = { label: "Investments", href: "/investments" }

/** "At the end of June" or "On Saturday, December 5", for a time that is over. */
function endOf(state: State, when: Period) {
  const month = monthIn(when)
  return month ? `At the end of ${monthName(state, month)}` : `On ${dayName(state, when.to)}`
}

const isAhead = (words: string) => / will /.test(words) && "I cannot see ahead."

/** A time that is over, if that is what the question is about. */
const past = ({ today }: State, when: Period | undefined) => (when && when.to < today ? when : undefined)

// ─── Accounts ───────────────────────────────────────────────────────────────

/** Net worth over the past six months, in the points the overview draws and counts. */
const halfYear = (state: State) =>
  weekly(lastDays(netWorthHistory(state), daysBetween(sameDay(state.today, -6), state.today)))

/** "What's my net worth?" and "How has it changed this year?" */
export const worth: Topic = {
  hears: (q) => q.cues.has("worth") && !q.accounts.length,
  takes: ["periods", "stranger"],
  among: amongAccounts,
  answer(q, state) {
    // Nobody has said what any one thing is worth: "How much is my house worth?"
    if (isNarrow(q)) return unknown(state)
    const when = q.periods.find(({ from }) => from <= state.today)
    const now = netWorthOn(state)
    const ahead = q.periods.length > 0 && !when && "I cannot see ahead."
    const next = ["How are my investments doing?", "How much did I save last month?"]
    const over = past(state, when)
    const unseen = over && outOfSight(state, over)
    if (unseen) return unseen
    if (over && !q.cues.has("change") && (monthIn(over) || over.from === over.to)) {
      return {
        text: `${endOf(state, over)} your net worth was ${money(netWorthOn(state, over.to))}. Now it is ${money(now)}.`,
        link: ACCOUNTS,
        next,
      }
    }
    const points = when
      ? netWorthHistory(state).filter(({ date }) => date >= addDays(when.from, -1) && date <= when.to)
      : halfYear(state)
    const [from, to] = [points[0]?.value ?? now, points.at(-1)?.value ?? now]
    const change = cents(to - from)
    const by = hasPercent(from, to)
      ? moneyAnd(Math.abs(change), Math.abs(changeBetween(from, to)))
      : money(Math.abs(change))
    const went = change === 0 ? "no different" : `${change > 0 ? "up" : "down"} ${by}`
    return {
      text: sentences(
        ahead,
        over
          ? `Your net worth went ${went} ${over.says}, to ${money(to)}. Now it is ${money(now)}.`
          : `Your net worth is ${money(now)}, ${went} ${when?.says ?? inThePast(state, 6)}.`,
        when && partlyInSight(state, when)
      ),
      figure: {
        kind: "line",
        title: "Net worth",
        points: points.length > 60 ? weekly(points) : points,
        minRange: leastRange(points.map(({ value }) => value)),
      },
      link: ACCOUNTS,
      next,
    }
  },
}

const NAMES: Record<Account["kind"], string> = {
  checking: "checking account",
  savings: "savings account",
  credit: "credit card",
  brokerage: "investments",
}

/** The kind of account a question is about, when there is none of that kind. */
const missing = (q: Question, state: State) =>
  (Object.keys(NAMES) as Account["kind"][]).find(
    (kind) =>
      !accountsOf(state, kind).length &&
      ((kind === "credit" && q.cues.has("owe")) ||
        ACCOUNT_WORDS[kind].split(", ").some((phrase) => q.words.includes(` ${phrase} `)))
  )

/** "How much is in my savings?", "What do I owe on my card?" and "How much money do I have?" */
export const balances: Topic = {
  hears: (q) =>
    !q.cues.has("spend") &&
    // What other people owe, and the numbers of accounts, are not written down anywhere.
    !/ owes? (me|us) | numbers? /.test(q.words) &&
    (q.accounts.length > 0 ||
      ((q.cues.has("account") || q.cues.has("owe")) && !q.categories.length && !q.merchants.length)),
  takes: ["accounts", "periods", "stranger"],
  among: amongAccounts,
  answer(q, state) {
    const over = past(state, q.periods[0])
    const unseen = over && outOfSight(state, over)
    if (unseen) return unseen
    const named = q.accounts.length ? q.accounts : q.cues.has("owe") ? accountsOf(state, "credit") : []
    const [account] = named
    if (account) {
      return {
        text: named.map((each) => aboutAccount(each, q, state)).join(" "),
        link: named.length > 1 ? ACCOUNTS : { label: account.name, href: accountHref(account.id) },
        next:
          account.kind === "credit"
            ? ["How much did I spend on my card last month?", "What bills are coming up?"]
            : ["What's my net worth?", account.kind === "savings" ? "How are my goals doing?" : "What bills are coming up?"],
      }
    }
    const next = ["What's my net worth?", "What do I owe on my card?"]
    if (!state.accounts.length) return { text: "There are no accounts yet.", link: ACCOUNTS, next }
    const none = missing(q, state)
    const date = over?.to
    const [cash, cards] = [accountsOf(state, "checking", "savings"), accountsOf(state, "credit")]
    const held = cash.map(({ id }) => `${money(balanceOn(state, id, date))} in ${accountCalled(state, id)}`)
    const rest = [
      accountsOf(state, "brokerage").length > 0 && "with your investments",
      cards.length > 0 &&
        `less what ${cards.length > 1 ? `your cards ${over ? "owed" : "owe"}` : `the card ${over ? "owed" : "owes"}`}`,
    ].filter((each) => each !== false)
    return {
      text: sentences(
        isAhead(q.words),
        none && `You have no ${NAMES[none]} here.`,
        `${over ? `${endOf(state, over)} you had` : "You have"} ${money(cashOn(state, date))} in cash${held.length > 1 ? `: ${list(held)}` : ""}.`,
        rest.length > 0 &&
          `${capital(rest.join(", and "))}, it ${over ? "all came" : "all comes"} to ${money(netWorthOn(state, date))}.`
      ),
      figure: {
        kind: "rows",
        title: "Your accounts",
        rows: state.accounts.map(({ id, name }) => ({
          label: name,
          values: [formatMoney(balanceOn(state, id, date))],
        })),
      },
      link: ACCOUNTS,
      next,
    }
  },
}

/** "the Halcyon card", but "The card" needs no other "the". */
const the = (name: string) => (/^the /i.test(name) ? lower(name) : `the ${name}`)

/** What an account holds or owes, and held or owed. */
function aboutAccount(account: Account, { words, periods }: Question, state: State) {
  const { id } = account
  const when = periods[0] ?? (/ (moved|transfers?|transferred|put|sent) /.test(words) ? aYear(state) : undefined)
  const over = past(state, when)

  if (account.kind === "credit") {
    const name = the(account.name)
    const owed = owedOn(state, over?.to, [account])
    const credit = inCreditOn(state, over?.to, [account])
    const payment = cardPayment(state, account)
    if (over) return `${endOf(state, over)} ${name} ${credit ? `was ${money(credit)} in credit` : `owed ${money(owed)}`}.`
    if (credit) return `${capital(name)} owes nothing, and is ${money(credit)} in credit.`
    return sentences(
      `${capital(name)} owes ${money(owed)}${account.limit ? `, which leaves ${money(cents(account.limit - owed))} of its ${money(account.limit)} limit` : ""}.`,
      payment &&
        payment.status !== "paid" &&
        (payment.status === "overdue"
          ? `Its payment was due on ${dayName(state, payment.due)}.`
          : payment.recurring.autopay
            ? `It is paid in full from ${accountCalled(state, payment.recurring.account)} on ${dayName(state, payment.due)}.`
            : `Its payment is due on ${dayName(state, payment.due)}, and you pay that one yourself.`)
    )
  }

  const balance = balanceOn(state, id, over?.to)
  const moved = when ? within(state.transactions, when).filter((t) => t.account === id) : []
  const flows = movedBy(moved)
  return sentences(
    isAhead(words),
    over
      ? `${endOf(state, over)} ${accountCalled(state, id)} ${balance < 0 ? `was overdrawn by ${money(-balance)}` : `held ${money(balance)}`}.`
      : `${account.name} ${balance < 0 ? `is overdrawn by ${money(-balance)}` : `holds ${money(balance)}`}.`,
    !over && account.rate !== undefined && `It pays ${bold(formatRate(account.rate))} a year.`,
    when && moved.length > 0 && `${money(flows.in)} went in and ${money(flows.out)} came out ${when.says}.`
  )
}

/** "Is my debit card frozen?" and "When does my card expire?" */
export const cards: Topic = {
  hears: (q) => q.cues.has("card"),
  among: { what: "cards", names: ({ cards }) => cards.map(({ name }) => name) },
  answer(q, state) {
    const kind = ["debit", "credit"].find((each) => q.words.includes(` ${each} `))
    const found = state.cards.filter((card) => !kind || card.kind === kind)
    const frozen = found.filter((card) => card.frozen)
    const none = "You have no cards here."
    const link = { label: "Cards", href: "/cards" }
    const next = ["How much did I spend on my card last month?", "Is anything overdue?"]
    const called = ({ name, last4 }: State["cards"][number]) => (last4 ? `${name}, ending in ${bold(last4)},` : name)
    if (/ expires? /.test(q.words))
      return {
        text:
          found
            .map((card) => (card.expires ? `${called(card)} runs to ${card.expires}.` : `I do not know when ${card.name} runs out.`))
            .join(" ") || none,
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
        : found.length
          ? "No, it is not frozen."
          : none,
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
  among: { what: "investments", names: (state) => positions(state).map((position) => position.name) },
  answer(q, state) {
    if (q.security) return oneInvestment(state, q.security.symbol, q.periods[0])
    const ranked = positions(state).sort((a, b) => b.gainPercent - a.gainPercent)
    const [best, worst] = [ranked[0], ranked[ranked.length - 1]]
    if (!best) {
      const text = accountsOf(state, "brokerage").length
        ? `Your investments are worth ${money(portfolioOn(state))}. I do not know what they are, so that is all I can say.`
        : "You do not own any investments yet."
      return { text, link: INVESTMENTS, next: ["What's my net worth?"] }
    }
    const gain = sum(ranked.map((position) => position.gain))
    const cost = sum(ranked.map((position) => position.cost))
    const when = q.periods.find(({ from }) => from <= state.today)
    const change = when && cents(investedOn(state, when.to) - investedOn(state, addDays(when.from, -1)))
    const [all, owned] = [portfolioOn(state), investedOn(state)]
    const gained = `${moneyAnd(Math.abs(gain), Math.abs(gain) / cost)} ${gain < 0 ? "less" : "more"} than`
    return {
      text: sentences(
        all === owned
          ? `Your investments are worth ${money(all)}, ${gained} they cost.`
          : `Your investments are worth ${money(all)}. Of that, ${money(owned)} is in what you own here, ${gained} it cost.`,
        change !== undefined &&
          `They ${when && when.to < state.today ? "went" : "are"} ${change < 0 ? "down" : "up"} ${money(Math.abs(change))} ${when?.says}.`,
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

function oneInvestment(state: State, symbol: string, when: Period | undefined): Answer {
  const { name, about } = securityOf(state, symbol)!
  const owned = positions(state).find((position) => position.symbol === symbol)
  const history = priceHistory(state, symbol)
  const closeBy = (date: string) => history.findLast((point) => point.date <= date)?.value ?? history[0].value
  const price = !history.length
    ? "There are no prices for it yet."
    : when && when.from < state.today
      ? `A share went ${upOrDown(changeBetween(closeBy(addDays(when.from, -1)), closeBy(when.to)), formatFineChange)} ${when.says}, and closed at ${money(priceOf(state, symbol))} today.`
      : `A share closed at ${money(priceOf(state, symbol))} today, ${upOrDown(dayChange(state, symbol), formatFineChange)}.`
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
  hears: (q, state) => q.cues.has("status") && !past(state, q.periods[0]),
  answer(_, state) {
    const { left, perDay } = leftToSpend(state)
    const now = netWorthOn(state)
    const then = halfYear(state)[0]?.value ?? now
    const rise = then !== now && hasPercent(then, now) && `, ${upOrDown(changeBetween(then, now))} ${inThePast(state, 6)}`
    const [first] = attention(state)
    const need = () => {
      switch (first?.kind) {
        case "overdrawn":
          return `${first.account.name} is overdrawn by ${money(first.amount)}.`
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
        Object.keys(state.limits).length > 0 &&
          (left < 0
            ? `You are ${money(-left)} over what you planned for the month.`
            : `You have ${money(left)} left to spend this month, ${money(perDay)} a day.`),
        `Your net worth is ${money(now)}${rise || ""}.`,
        need()
      ),
      link: { label: "Overview", href: "/" },
      next: ["What bills are coming up?", "How are my goals doing?"],
    }
  },
}
