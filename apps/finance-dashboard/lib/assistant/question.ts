import { categories, SPENDING } from "@/lib/categories"
import { isSpending } from "@/lib/finance/spending"
import type { Account, Recurring, State, Transaction } from "@/lib/finance/types"

import { blanked, findPeriods, numberOf } from "./period"
import type { Question } from "./types"
import { alike, cuesIn, isCommon, isFiller, plain, spelled } from "./words"

/** What people call the accounts of a kind. */
export const ACCOUNT_WORDS: Record<Account["kind"], string> = {
  checking: "checking, debit card",
  savings: "savings, have i saved",
  credit: "card, cards, credit card, credit cards, credit limit, much credit",
  brokerage: "brokerage",
}

const MONTHS = "january february march april june july august september october november december".split(" ")
const NUMBER = "\\d+|two|three|four|five|six|seven|eight|nine|ten"

/** The amount in "$1,200.50", "400 dollars" and "3k". */
const AMOUNT = / (?:\$ ?(\d+(?:\.\d+)?)(k?)|(\d+(?:\.\d+)?)(?:(k)| (?:dollars?|bucks|euros?|pounds?)))(?= )/
const COUNT = new RegExp(
  ` (?:top|biggest|latest|last) (${NUMBER}) | (${NUMBER}) (?:biggest|largest|most expensive|latest|last) `
)

/** Words that a name comes after: "on pets", "my pension", "did Netflix", "coffee or cabs". */
const BEFORE_NAMES = new Set(
  "about on at to for from in with by of my the a an our any some called and or vs versus than compare did does is are was were pay paid paying owe".split(" ")
)
/** Words after "at" that are not a place. Any others are, as in "at Best Buy". */
const NO_PLACES = new Set(
  "the a an my our any all each every this that these those least most first last once end work home night shops stores places about around in on for from to and or than with by of besides".split(" ")
)
/** What money can be spent at, on or in, though a question with one of these in it is mostly about something else. */
const BOUGHT = / (?:at|on|in) (?:the |my )?(market|stocks?|shares?|investments?|debt|cash) /

const tokens = (words: string) => words.split(" ").filter(Boolean)
/** Each phrase for something, with what it stands for. */
const pairs = <T>(one: T, name: string, aka = "") =>
  [name, ...aka.split(", ")].filter(Boolean).map((phrase) => [phrase, one] as const)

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

/** Tells whether a transaction, or the note on it, has all of some words in it. */
export function mentioning(words: string) {
  const all = tokens(plain(words))
  return (t: Transaction) =>
    t.category !== "Transfers" && all.every((word) => wordsOf(t).some((each) => alike(word, each)))
}

/** Takes a question apart. */
export function read(text: string, state: State): Question {
  const spending = state.transactions.filter(isSpending)
  const payees = [...new Set(spending.map(payee))]
  const called = SPENDING.flatMap((category) => pairs(category, category.toLowerCase(), categories[category].aka))
  const names = [...payees, ...state.goals.map((goal) => goal.name), ...state.securities.map((each) => each.name)]
  const known = [...MONTHS, ...called.map(([phrase]) => phrase), ...names.flatMap((name) => tokens(plain(name)))]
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
  const accountsInFull = find(state.accounts.map((each) => [plain(each.name).trim(), each] as const).filter(isName))
  const goalNames = state.goals.flatMap((each) => {
    const name = plain(each.name)
      .trim()
      .replace(/^(a|the|my) /, "")
    return pairs(each, name, each.aka)
  })
  // What has been spent on a bike is not what has been saved for one.
  const isSpent = / (spend|spent|spending) /.test(rest) && !/ goals? /.test(rest)
  const goalInFull = isSpent ? undefined : find(goalNames.filter(isName))[0]
  const cues = cuesIn(rest)
  const amount = AMOUNT.exec(rest)
  if (amount) blank(amount.index + 1, amount[0].length - 1)
  const when = findPeriods(state, rest)
  rest = when.rest
  const count = COUNT.exec(rest)
  if (count) blank(count.index + 1, count[0].length - 2)
  const inCategories = find(called)
  const ofKind = find(state.accounts.flatMap((each) => pairs(each, "", ACCOUNT_WORDS[each.kind])))
  // "A new phone" is not the phone bill.
  const bills = state.recurring.filter(({ kind }) => kind === "bill" || kind === "subscription")
  const billInFull = / (a|new) (phone|tv) /.test(rest)
    ? undefined
    : find(bills.flatMap((each) => pairs(each, plain(each.name).trim(), each.aka)))[0]
  const loose = / (\d{2,}(?:\.\d+)?) /.exec(rest)?.[1]

  // What is left that is not a common word is a name, or part of one, and so is the market in "I spent at the market".
  const left = tokens(rest)
  const bought = cues.has("spend") ? BOUGHT.exec(rest)?.[1] : undefined
  const isPlain = (word: string) => isCommon(word) && word !== bought
  const spare = left.filter((word) => !isPlain(word))
  /** Those whose names have the most of the words that are left. */
  function best<T>(all: T[], name: (one: T) => string, same: (a: string, b: string) => boolean) {
    const scores = all.map((one) => {
      const own = tokens(plain(name(one))).filter((word) => !isPlain(word))
      return spare.filter((word) => own.some((each) => same(word, each))).length
    })
    const top = Math.max(1, ...scores)
    return all.filter((_, i) => scores[i] === top)
  }
  const exactly = (a: string, b: string) => a === b || a === `${b}s` || `${a}s` === b

  const accounts = accountsInFull.length
    ? accountsInFull
    : ofKind.length || cues.has("spend")
      ? ofKind
      : best(state.accounts, ({ name }) => name, exactly)
  const goal = goalInFull ?? (isSpent ? undefined : best(state.goals, ({ name }) => name, exactly)[0])
  // "At Northpeak" is the shop. Anywhere else it is the company.
  const isPlace = left.some((word, i) => /^(at|from)$/.test(word) && spare.includes(left[i + 1]))
  const security = isPlace ? undefined : best(state.securities, ({ name, symbol }) => `${name} ${symbol}`, exactly)[0]
  // "Groceries at Juniper Market" is about one thing, "coffee and groceries" about two.
  const isList = / (and|or|plus|vs|versus) /.test(words)
  const isIn = (each: string) => spending.some((t) => payee(t) === each && inCategories.some((category) => category === t.category))
  const merchants = (inFull.length ? inFull : best(payees, (each) => each, alike)).filter(
    (each) => !inCategories.length || isList || isIn(each)
  )
  const bill =
    billInFull ??
    (merchants.length
      ? bills.find((item) => merchants.length === 1 && payeeOf(item) === merchants[0] && !security)
      : best(bills, ({ name }) => name, exactly)[0])
  const named = merchants.length || inCategories.length || bill || goal || security
  const paid = bill && !merchants.length ? [payeeOf(bill)] : merchants
  // A bill says more than its category: "my travel insurance" is not about travel.
  const about = bill && !isList ? [] : inCategories

  // Words that name nothing, and that it cannot do without, may be in what a transaction says, or in the note on it.
  // It cannot do without the name of a place, whatever else that means: "Best Buy".
  const isPlaceName = (i: number): boolean =>
    i > 0 &&
    !NO_PLACES.has(left[i]) &&
    !left[i].includes("_") &&
    (left[i - 1] === "at" || (isFiller(left[i - 1]) && isPlaceName(i - 1)))
  const needed = left.filter((word, i) => !isFiller(word) || word === bought || isPlaceName(i))
  const isMentioned = (some: string) => state.transactions.some(mentioning(some))
  const mention = [needed.join(" "), ...[...needed].reverse()].find((some) => some !== "" && isMentioned(some))

  // Or they are nowhere.
  const ours = [...state.accounts, ...state.cards, state.profile].flatMap(({ name }) => tokens(plain(name)))
  const isBeside = merchants.length > 0 || inCategories.length > 0 || accounts.length > 0
  const strange = needed.filter((word) => !ours.includes(word) && !(isBeside && isMentioned(word)))
  const stranger = bill || goal || security ? null : strangerIn(left, needed, strange, isBeside)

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
    accounts,
    bill: bill ?? null,
    goal: goal ?? null,
    security: security ?? null,
    stranger: stranger && asWritten(stranger, text),
  }
}

/**
 * A name that is nowhere in the data: strange words in what is left of a question, with the other ones around them that it
 * needs. Beside a name that is there they have to be where a name would, as in "coffee at Starbucks", or be next to part
 * of that one, as "Home Depot" is no Harbor Home.
 */
function strangerIn(left: string[], needed: string[], strange: string[], isBeside: boolean) {
  const all = [...left.keys()].filter((i) => strange.includes(left[i]))
  const first =
    all.find((i) => BEFORE_NAMES.has(left[i - 1])) ?? all.find((i) => !isBeside || i === 0 || needed.includes(left[i - 1]))
  if (first === undefined) return null
  let [from, to] = [first, first + 1]
  while (needed.includes(left[from - 1])) from--
  while (needed.includes(left[to])) to++
  return left.slice(from, to).join(" ")
}

/** Some words with the capitals the question gave them, and whatever it has between them. */
const asWritten = (words: string, text: string) =>
  new RegExp(words.replace(/[$./]/g, "\\$&").replaceAll(" ", "\\W+"), "i").exec(text)?.[0] ?? words
