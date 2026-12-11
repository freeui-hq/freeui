import type { Spending } from "@/lib/categories"
import type { OpenDialog } from "@/lib/dialogs"
import type { Point } from "@/lib/finance/balances"
import type { Account, Goal, Recurring, Security, State, Transaction } from "@/lib/finance/types"

import type { Period } from "./period"
import type { Cue } from "./words"

/** A question, taken apart: what it wants to know, and everything it names. */
export type Question = {
  /** Its words, as plain() in words.ts leaves them. */
  words: string
  cues: Set<Cue>
  /** The times it mentions, in order. */
  periods: Period[]
  /** An amount of money, and whether it means over or under that. */
  amount: number | null
  bound: "over" | "under" | null
  /** It is about everything but what it names: "not counting rent". */
  except: boolean
  /** How many it asks for: "top 5". */
  count: number | null
  categories: Spending[]
  /** Who was paid. */
  merchants: string[]
  /** They are beside the categories, not in them: "coffee and groceries". */
  apart: boolean
  /** Words that some transactions have in them, or in their notes: "desk". */
  mention: string | null
  /** Accounts it names, or every one of the kind it names. */
  accounts: Account[]
  bill: Recurring | null
  goal: Goal | null
  security: Security | null
  /** A name or a thing that is nowhere in the data: "my Paris goal", "haircuts". */
  stranger: string | null
}

/** What a follow-up can change, such as the time in "And in October?" */
export type Slot = Exclude<keyof Question, "words" | "cues" | "bound" | "except" | "count" | "apart">

/** Something the assistant can answer questions about. */
export type Topic = {
  /** Whether a question is about this. */
  hears: (question: Question, state: State) => boolean
  /** What a follow-up can change. */
  takes?: Slot[]
  /** What it looks names up among, and which there are, to say so when one is not there. */
  among?: { what: string; names: (state: State) => string[] }
  answer: (question: Question, state: State) => Answer
}

export type Answer = {
  /** A sentence or two. Every figure is in **bold**, which is also what Hide amounts blurs. */
  text: string
  figure?: Figure | undefined
  /** The page the figures are from, or a dialog that does what was asked. */
  link?: { label: string; href: string } | { label: string; dialog: OpenDialog }
  /** Questions to ask next. */
  next: string[]
}

/** A small table or chart to show with an answer. */
export type Figure = { title: string } & (
  | { kind: "rows"; heads?: string[]; rows: Row[] }
  | { kind: "months"; months: { month: string; value: number; marked?: boolean }[] }
  | { kind: "line"; points: Point[]; /** The least its height stands for. */ minRange?: number }
)

export type Row = {
  label: string
  /** A quieter line under the label. */
  note?: string | undefined
  /** The figures at the end of the row. The last is the one that matters. */
  values: string[]
  /** The length of its bar, from 0 to 1. */
  bar?: number
  /** Over a limit, or late. */
  alert?: boolean
  /** What the rows above it come to. */
  total?: boolean
  /** Shows the category's icon. */
  category?: string
  /** Opens this transaction. */
  transaction?: Transaction
  /** Leads to this page. */
  href?: string
}
