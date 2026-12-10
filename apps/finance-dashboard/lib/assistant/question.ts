import { CATEGORIES } from "@/lib/categories"
import { recurring } from "@/lib/finance/sample/ledger"
import { securities } from "@/lib/finance/sample/market"
import { isSpending } from "@/lib/finance/spending"
import type { Recurring, State, Transaction } from "@/lib/finance/types"

import { blanked, findPeriods, numberOf } from "./period"
import type { Question } from "./types"
import { alike, cuesIn, isCommon, plain, spelled } from "./words"

/** Other words for a category. Its own name counts too, and a word can stand for two. */
const CATEGORY_WORDS: Record<string, string> = {
  Housing: "house, apartment, flat, mortgage",
  Groceries: "grocery, grocery trip, grocery run, food shopping, supermarket, food",
  Dining:
    "eating out, eat out, ate out, eaten out, going out, restaurant, restaurants, takeout, take out, takeaway, takeaways, lunch, lunches, dinner, dinners, meals, food",
  Transport: "transportation, public transport, commuting, commute, taxi, taxis, getting around",
  Shopping: "clothes, clothing",
  Travel: "traveling, travelling, trip, trips, vacation, vacations, holiday, flight, flights, fly, flew, hotel, hotels",
  Bills: "utilities, utility",
  Health: "healthcare, medical, doctor, doctors, medicine",
  Subscriptions: "subscription, subs, streaming",
}

/** Words for an account, by its id. */
const ACCOUNT_WORDS: Record<string, string> = {
  checking: "checking, debit card",
  savings: "savings, have i saved",
  card: "card, credit card, credit limit, much credit",
  brokerage: "brokerage",
}

/** Words for a bill, by its id. Its name is found among the shops. */
const BILL_WORDS: Record<string, string> = {
  rent: "rent",
  power: "power, electric, electricity, energy",
  gym: "gym",
  internet: "internet, wifi, broadband",
  insurance: "insurance",
  tv: "tv",
  music: "music",
  phone: "phone, mobile",
}

/** Words for a goal, by its id, besides its name. */
const GOAL_WORDS: Record<string, string> = {
  "rainy-day": "emergency, emergency fund",
  home: "a house, a home, the home, our home, house deposit, down payment, buy a place, buy a flat, buy an apartment",
}

const MONTHS = "january february march april june july august september october november december".split(" ")
const NUMBER = "\\d+|two|three|four|five|six|seven|eight|nine|ten"

/** The amount in "$1,200.50", "400 dollars" and "3k". */
const AMOUNT = / (?:\$ ?(\d+(?:\.\d+)?)(k?)|(\d+(?:\.\d+)?)(?:(k)| (?:dollars?|bucks)))(?= )/
const COUNT = new RegExp(
  ` (?:top|biggest|latest|last) (${NUMBER}) | (${NUMBER}) (?:biggest|largest|most expensive|latest|last) `
)

/** Words that a name comes after: "on pets", "my pension". */
const BEFORE_NAMES = new Set("about on at for from in with of my the a an our any some called".split(" "))

const list = (words: string | undefined) => words?.split(", ") ?? []
const tokens = (words: string) => words.split(" ").filter(Boolean)
const pairs = (words: Record<string, string>) =>
  Object.entries(words).flatMap(([one, phrases]) => list(phrases).map((phrase) => [phrase, one] as const))

/** Who a transaction paid, as merchants() in lib/finance names them. */
export const payee = (t: Transaction) => t.merchant ?? t.description
const payeeOf = (item: Recurring) => item.merchant ?? item.name

/** The words of a transaction and of the note on it, kept so that each is only taken apart once. */
const said = new WeakMap<Transaction, string[]>()
function wordsOf(t: Transaction) {
  const words = said.get(t) ?? tokens(plain([t.description, t.merchant, t.note].join(" ")))
  said.set(t, words)
  return words
}

/** Whether a transaction, or the note on it, has all of some words in it. */
export const mentions = (t: Transaction, words: string) =>
  t.category !== "Transfers" && tokens(plain(words)).every((word) => wordsOf(t).some((each) => alike(word, each)))

/** Takes a question apart. */
export function read(text: string, state: State): Question {
  const spending = state.transactions.filter(isSpending)
  const payees = [...new Set(spending.map(payee))]
  const categories = CATEGORIES.filter((each) => each !== "Income" && each !== "Transfers").flatMap((category) =>
    [category.toLowerCase(), ...list(CATEGORY_WORDS[category])].map((phrase) => [phrase, category] as const)
  )
  const names = [...payees, ...state.goals.map((goal) => goal.name), ...securities.map((each) => each.name)]
  const known = [...MONTHS, ...categories.map(([phrase]) => phrase), ...names.flatMap((name) => tokens(plain(name)))]
  const words = ` ${tokens(plain(text))
    .map((word) => spelled(word, known))
    .join(" ")} `

  // What has been understood is crossed out of the rest, so that nothing else is read into it.
  let rest = words
  const blank = (at: number, length: number) => {
    rest = blanked(rest, at, length)
  }
  /** What some phrases stand for, in the order the question has them. Longer phrases are looked for first. */
  function find<T>(all: (readonly [phrase: string, one: T])[]) {
    const phrases = [...new Set(all.map(([phrase]) => phrase))].sort((a, b) => b.length - a.length)
    const found = phrases.flatMap((phrase) => {
      const at = rest.indexOf(` ${phrase} `)
      if (at === -1) return []
      blank(at + 1, phrase.length)
      return [{ phrase, at }]
    })
    found.sort((a, b) => a.at - b.at)
    return [...new Set(found.flatMap(({ phrase }) => all.filter(([each]) => each === phrase).map(([, one]) => one)))]
  }

  // Names in full come before everything, so that "Saffron House" is not about the house. One that
  // is only a common word, such as a transaction someone called "It", is not looked for.
  const isName = ([name]: readonly [string, unknown]) => tokens(name).length > 1 || !isCommon(name)
  const inFull = find(payees.map((each) => [plain(each).trim(), each] as const).filter(isName))
  const goalNames = state.goals.flatMap((each) =>
    [
      plain(each.name)
        .trim()
        .replace(/^(a|the|my) /, ""),
      ...list(GOAL_WORDS[each.id]),
    ].map((phrase) => [phrase, each] as const)
  )
  const goalInFull = find(goalNames.filter(isName))[0]
  const cues = cuesIn(rest)
  const amount = AMOUNT.exec(rest)
  if (amount) blank(amount.index + 1, amount[0].length - 1)
  const when = findPeriods(rest)
  rest = when.rest
  const count = COUNT.exec(rest)
  if (count) blank(count.index + 1, count[0].length - 2)
  const inCategories = find(categories)
  const account = find(pairs(ACCOUNT_WORDS))[0]
  // "A new phone" is not the phone bill.
  const billId = / (a|new) (phone|tv) /.test(rest) ? undefined : find(pairs(BILL_WORDS))[0]
  const loose = / (\d{2,}(?:\.\d+)?) /.exec(rest)?.[1]

  // What is left that is not a common word is a name, or part of one.
  const left = tokens(rest)
  const spare = left.filter((word) => !isCommon(word))
  /** Those whose names have the most of the words that are left. */
  function best<T>(all: T[], name: (one: T) => string, same: (a: string, b: string) => boolean) {
    const scores = all.map((one) => {
      const own = tokens(plain(name(one))).filter((word) => !isCommon(word))
      return spare.filter((word) => own.some((each) => same(word, each))).length
    })
    const top = Math.max(1, ...scores)
    return all.filter((_, i) => scores[i] === top)
  }
  const exactly = (a: string, b: string) => a === b || a === `${b}s` || `${a}s` === b

  const goal = goalInFull ?? best(state.goals, ({ name }) => name, exactly)[0]
  // "At Northpeak" is the shop. Anywhere else it is the company.
  const isPlace = left.some((word, i) => /^(at|from)$/.test(word) && spare.includes(left[i + 1]))
  const security = isPlace ? undefined : best(securities, ({ name, symbol }) => `${name} ${symbol}`, exactly)[0]
  // "Groceries at Juniper Market" is about one thing, "coffee and groceries" about two.
  const isList = / (and|or|plus|vs|versus) /.test(words)
  const isIn = (each: string) => spending.some((t) => payee(t) === each && inCategories.includes(t.category))
  const merchants = (inFull.length ? inFull : best(payees, (each) => each, alike)).filter(
    (each) => !inCategories.length || isList || isIn(each)
  )
  const bill = recurring.find(
    (item) =>
      (item.kind === "bill" || item.kind === "subscription") &&
      (item.id === billId || (merchants.length === 1 && payeeOf(item) === merchants[0] && !security))
  )
  const named = merchants.length || inCategories.length || bill || goal || security
  const paid = bill && !merchants.length ? [payeeOf(bill)] : merchants
  // A bill says more than its category: "my travel insurance" is not about travel.
  const about = bill && !isList ? [] : inCategories

  // Words that name nothing may be in what a transaction says, or in the note on it.
  const mention = [spare.join(" "), ...[...spare].reverse()].find(
    (some) => some !== "" && state.transactions.some((t) => mentions(t, some))
  )

  return {
    words,
    cues,
    periods: when.periods,
    amount: amount
      ? Number(amount[1] ?? amount[3]) * (amount[2] || amount[4] ? 1000 : 1)
      : loose
        ? Number(loose)
        : null,
    bound: / (over|above|more than|at least) \$?\d/.test(words)
      ? "over"
      : / (under|below|less than) \$?\d/.test(words)
        ? "under"
        : null,
    except: / (except|excluding|without|besides|not counting|not including|apart from|other than) /.test(words),
    count: count ? numberOf(count[1] ?? count[2]) : null,
    categories: about,
    merchants: paid,
    apart: about.length > 0 && paid.some((each) => !isIn(each)),
    mention: !named && mention ? asWritten(mention, text) : null,
    account: account ?? null,
    bill: bill ?? null,
    goal: goal ?? null,
    security: security ?? null,
    stranger: named ? null : strangerIn(left, text),
  }
}

/** A name in what is left of a question: the words after "on" or "my" that are not common ones. */
function strangerIn(left: string[], text: string) {
  const first = left.findIndex((word, i) => !isCommon(word) && BEFORE_NAMES.has(left[i - 1]))
  if (first === -1) return null
  const after = left.findIndex((word, i) => i > first && isCommon(word))
  return asWritten(left.slice(first, after === -1 ? undefined : after).join(" "), text)
}

/** Some words with the capitals the question gave them. */
function asWritten(words: string, text: string) {
  const at = text.toLowerCase().indexOf(words)
  return at === -1 ? words : text.slice(at, at + words.length)
}
