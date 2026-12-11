import { CATEGORIES } from "@/lib/categories"

import { isDay, isMonth } from "./dates"
import { settled } from "./payments"
import { withTransactions } from "./since"
import type {
  Account,
  Card,
  Device,
  Goal,
  Holding,
  Preferences,
  Prices,
  Profile,
  Recurring,
  Security,
  State,
  Transaction,
} from "./types"

/*
 * Whether something has the shape of State. TypeScript knows that of what the app makes itself, and
 * not of what comes from outside it: what an API answers, and what a browser has kept.
 */

/** Says where something is not what it should be, such as "goals[2].target", and nothing when it is. */
type Check = (value: unknown, at: string) => string | undefined

const is =
  (test: (value: unknown) => boolean): Check =>
  (value, at) =>
    test(value) ? undefined : at

const text = is((value) => typeof value === "string")
const number = is(Number.isFinite)
const flag = is((value) => typeof value === "boolean")
const date = is((value) => typeof value === "string" && isDay(value))
const month = is((value) => typeof value === "string" && isMonth(value))
const dayOfMonth = is((value) => Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 31)
const oneOf = (...choices: readonly unknown[]) => is((value) => choices.includes(value))

/** Something that can be left out. */
const maybe =
  (check: Check): Check =>
  (value, at) =>
    value == null ? undefined : check(value, at)

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/** Every one of a list. */
const each =
  (check: Check): Check =>
  (value, at) =>
    Array.isArray(value) ? value.map((one, i) => check(one, `${at}[${i}]`)).find(Boolean) : at

/** Every one of some things that are known by name. */
const named =
  (check: Check): Check =>
  (value, at) =>
    isObject(value) ? Object.keys(value).map((name) => check(value[name], `${at}.${name}`)).find(Boolean) : at

/** An object. It takes a check for every field of its type, so that a new one cannot be forgotten here, unless only some of its kinds have it. */
const object =
  <Type>(fields: Record<keyof Type, Check>): Check =>
  (value, at) =>
    isObject(value)
      ? Object.entries<Check>(fields)
          .map(([field, check]) => check(value[field], `${at}.${field}`))
          .find(Boolean)
      : at

const parts: Record<keyof State, Check> = {
  today: date,
  live: maybe(flag),
  since: date,
  began: maybe(date),
  accounts: each(
    object<Account>({
      id: text,
      name: text,
      kind: oneOf("checking", "savings", "credit", "brokerage"),
      last4: maybe(text),
      institution: maybe(text),
      opened: maybe(date),
      opening: number,
      since: maybe(date),
      limit: maybe(number),
      rate: maybe(number),
    })
  ),
  transactions: each(
    object<Transaction>({
      id: text,
      date,
      description: text,
      merchant: maybe(text),
      category: oneOf(...CATEGORIES),
      account: text,
      amount: number,
      status: oneOf("posted", "pending"),
      note: maybe(text),
      settles: maybe(text),
      otherSide: maybe(text),
    })
  ),
  recurring: each(
    object<Recurring & { to?: string }>({
      id: text,
      name: text,
      aka: maybe(text),
      merchant: maybe(text),
      category: oneOf(...CATEGORIES),
      account: text,
      day: dayOfMonth,
      amount: number,
      amounts: maybe(named(number)),
      autopay: flag,
      from: maybe(date),
      until: maybe(date),
      kind: oneOf("bill", "subscription", "income", "transfer"),
      to: (value, at) => (value === undefined ? undefined : text(value, at)),
    })
  ),
  limits: named(number),
  limitsSince: maybe(named(month)),
  goals: each(
    object<Goal>({
      id: text,
      name: text,
      aka: maybe(text),
      target: number,
      saved: number,
      monthly: number,
      by: maybe(month),
      note: maybe(text),
    })
  ),
  cards: each(
    object<Card>({
      id: text,
      name: text,
      last4: maybe(text),
      holder: maybe(text),
      expires: maybe(text),
      kind: oneOf("debit", "credit"),
      account: text,
      frozen: flag,
      lost: maybe(flag),
      monthlyLimit: maybe(number),
      online: flag,
      contactless: flag,
      abroad: flag,
    })
  ),
  securities: each(
    object<Security>({
      symbol: text,
      name: text,
      assetClass: oneOf("stocks", "bonds", "real-estate"),
      about: text,
      watched: flag,
    })
  ),
  holdings: each(object<Holding>({ symbol: text, account: text, shares: number, cost: number })),
  prices: object<Prices>({ days: each(date), closes: named(each(number)) }),
  read: each(text),
  profile: object<Profile>({ name: text, email: text, image: maybe(text) }),
  preferences: object<Preferences>({
    alerts: object<Preferences["alerts"]>({ large: flag, bills: flag, budgets: flag, weekly: flag }),
    twoStep: flag,
  }),
  devices: each(object<Device>({ id: text, name: text, lastUsed: date, current: maybe(flag) })),
}

/** Where some parts of a state are not what they should be, and nothing when they all are. */
export const flawIn = (some: Partial<Record<keyof State, unknown>>) =>
  Object.entries(some)
    .map(([part, value]) => parts[part as keyof State]?.(value, part))
    .find(Boolean)

/** Where something is not a state, such as "state.goals[2].target", and nothing when it is one. */
export const flawOf = (value: unknown) => object<State>(parts)(value, "state")

/** The same without what is null, which is how JSON can say that there is none. */
export function withoutNulls<Value>(value: Value): Value {
  if (Array.isArray(value)) return value.map(withoutNulls) as Value
  if (!isObject(value)) return value
  const fields = Object.entries(value).flatMap(([field, each]) => (each === null ? [] : [[field, withoutNulls(each)]]))
  return Object.fromEntries(fields) as Value
}

/** Hands on a state that was loaded, in order and with its bills paid, unless it is not one. */
export function checked(found: State): State {
  const flaw = flawOf(found)
  if (flaw) throw new Error(`What loadState() returned is not a State. Look at ${flaw}.`)
  const state = withoutNulls(found)
  const then = { ...state, ...withTransactions(state, state.transactions) }
  return { ...then, transactions: settled(then) }
}
