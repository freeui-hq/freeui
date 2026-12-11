import { SPENDING } from "@/lib/categories"
import { APP_NAME } from "@/lib/config"
import { accountsOf } from "@/lib/finance/balances"
import { inMonth, isSpending, monthBehind } from "@/lib/finance/spending"
import type { State } from "@/lib/finance/types"

import { monthName } from "../period"
import { lower, money } from "../say"
import type { Answer, Topic } from "../types"
import { plain } from "../words"
import { DESK } from "./parts"

/* What is said to the assistant, or asked of it. */

/** What the assistant is called, as a question would put it. */
const NAME = plain(APP_NAME).trim()

/** What a month's money went on the most often, which is what people wonder about. */
function oftenest(state: State, month: string) {
  const times = new Map<string, number>()
  for (const t of inMonth(state.transactions, month)) if (isSpending(t)) times.set(t.category, (times.get(t.category) ?? 0) + 1)
  return [...times].sort(([, a], [, b]) => b - a)[0]?.[0] ?? SPENDING[0]!
}

/** Questions to begin with. */
export const starters = (state: State) => [
  `How much was ${oftenest(state, monthBehind(state)).toLowerCase()} in ${monthName(state, monthBehind(state))}?`,
  "How much is left this month?",
  "What bills are coming up?",
  DESK,
  "How are my goals doing?",
  "How has my net worth changed?",
]

export const unknown = (state: State): Answer => ({
  text: "I do not know that. What I can tell you about is your spending, bills, budgets, goals, accounts and investments.",
  next: starters(state).slice(0, 4),
})

const THANKS = new RegExp(
  `^ (ok |okay |oh |ah )*(thanks|thank you|cheers|great|perfect|nice|cool|awesome|ok|okay|got it)( (so much|very much|a lot|thanks|thank you|one|${NAME}))* $`
)

/** "Thanks!" */
export const thanks: Topic = {
  hears: (q) => THANKS.test(q.words),
  answer: (_, state) => ({ text: "Any time. What else would you like to know?", next: starters(state).slice(1, 4) }),
}

const HELLO = new RegExp(`^ (hi|hello|hey|good (morning|afternoon|evening))( (there|${NAME}))? $`)

/** "Hi" */
export const hello: Topic = {
  hears: (q) => HELLO.test(q.words),
  answer: (_, state) => ({
    text: `Hello, ${state.profile.name.split(" ")[0]}. What would you like to know?`,
    next: starters(state).slice(0, 3),
  }),
}

/** "What can you do?" */
export const help: Topic = {
  hears: (q) => q.cues.has("help"),
  answer: (_, state) => ({
    text: `I can tell you what you have spent and on what, how much is left, which bills are coming, whether you can afford something, and how your goals, accounts and investments stand. There is no model behind me: I look for the words I know and work the answer out from what is in ${APP_NAME}.`,
    next: starters(state).slice(0, 4),
  }),
}

const ASKED =
  "please |can you |could you |would you |i want to |i would like to |i need to |help me |how (?:do|can) i |where (?:do|can) i "
const VERBS =
  "pay|move|transfer|send|add|record|create|make a|set|change(?! (?:in|since|from) )|edit|update|raise|increase|lower|reduce|decrease|freeze|unfreeze|block|cancel|delete|remove|turn|switch|hide|export|download|buy|sell|invest"
const DO = new RegExp(`^ (?:${ASKED})*(${VERBS}) `)

/** What people call the kinds of account they move money between. */
const KINDS = { checking: "checking", savings: "savings", card: "credit" } as const

/** The page to do something on, by the words for it. */
const PLACES: [words: RegExp, label: string, href: string][] = [
  [
    / (password|two step|code|theme|dark|light|name|photo|picture|email|alerts?|notifications?|amounts|data|everything) /,
    "Settings",
    "/settings",
  ],
  [/ (export|download|transactions?) /, "Transactions", "/transactions"],
  [/ (budgets?|limits?|spending) /, "Budgets", "/budgets"],
  [/ goals? /, "Goals", "/goals"],
  [/ (invest|stocks?|shares?|portfolio) /, "Investments", "/investments"],
  [/ (cards?|freeze|unfreeze) /, "Cards", "/cards"],
  [/ accounts? /, "Accounts", "/accounts"],
  [/ (pay|cancel|bills?|subscriptions?|rent) /, "Bills", "/bills"],
]

/** "Move $200 to savings": what it cannot do itself, but knows the place for. */
export const act: Topic = {
  // To buy a desk is something to afford. To buy shares is something to do.
  hears: (q) => DO.test(q.words) && !q.cues.has("trim") && (!q.words.includes(" buy ") || q.security !== null),
  answer(q, state) {
    const verb = DO.exec(q.words)?.[1] ?? ""
    const card = verb === "pay" ? q.accounts.find(({ kind }) => kind === "credit") : undefined
    if (["move", "transfer", "send"].includes(verb) || card) {
      const account = (after: string) => {
        const said = new RegExp(` ${after} (?:my |the )?(?:credit )?(checking|savings|card) `).exec(q.words)?.[1]
        return said && accountsOf(state, KINDS[said as keyof typeof KINDS])[0]?.id
      }
      const from = account("from")
      const to = card ? card.id : account("(?:to|into)")
      return {
        text: `I cannot move money, but the form is ready for you${q.amount ? `, with ${money(q.amount)} in it` : ""}.`,
        link: {
          label: "Move money",
          dialog: {
            kind: "transfer",
            ...(from ? { from } : {}),
            ...(to ? { to } : {}),
            ...(q.amount ? { amount: q.amount } : {}),
          },
        },
        next: ["How much is in my savings?", "What do I owe on my card?"],
      }
    }
    const next = starters(state).slice(0, 2)
    const named = q.goal ? "Goals" : q.security ? "Investments" : q.bill ? "Bills" : null
    const [, label, href] = PLACES.find(([words, label]) => words.test(q.words) || label === named) ?? [
      null,
      "Overview",
      "/",
    ]
    if ((verb === "add" || verb === "record") && (label === "Overview" || label === "Transactions")) {
      return {
        text: "I cannot add that, but the form is ready for you.",
        link: { label: "Add a transaction", dialog: { kind: "transaction" } },
        next,
      }
    }
    return {
      text: `I can only answer questions. The ${lower(label)} page is the place for that.`,
      link: { label, href },
      next,
    }
  },
}
