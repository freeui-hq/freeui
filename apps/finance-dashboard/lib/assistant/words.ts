import { APP_NAME, LOCALE } from "@/lib/config"

/** What a question wants to know, and the words that give it away. To teach it another way of asking, add one. */
const CUES = {
  // What it is about.
  spend:
    "spend, spent, spending, cost, costs, costing, expense, expenses, expensive, pay for, paid for, how much have i paid, how much did i pay, charged, put on, went on, go on, goes out, blow, blew, blown, burn, burned, burnt, splurge, splurged, splurging, squander, squandered, waste, wasted, wasting, outgoings, expenditure, damage",
  bill: "bill, bills, due, upcoming, coming up, coming out, comes out, come out, going out, payment, payments, to pay, who do i pay, fixed costs, direct debits, run out of money, make it to payday",
  overdue: "overdue, late, behind on, missed",
  subscription: "subscription, subscriptions, subscribed, subs",
  pay: "paid, pay me, payday, pay day, paycheck, payslip, direct deposit, salary, wage, wages, earn, earned, earnings, income, make, made, bonus, come in, came in, coming in",
  keep: "save, saved, saving, savings rate, keep, kept, put away, put aside, set aside",
  interest: "interest, apy, do my savings pay, do my savings earn",
  goal: "goal, goals, saving for, save for, saving up, save up",
  left: "left, remaining, remains, can i spend, could i spend, safe to spend, still spend, to spend, to live on, spare, have until",
  budget: "budget, budgets, over budget, am i over, overspend, overspent, overspending, limit, limits, on track",
  account:
    "account, accounts, balance, balances, bank, cash, asset, assets, how much money, how much do i have, how much did i have, what do i have, have i got, is in my, where is my money, broke",
  owe: "owe, owes, owing, debt",
  worth: "net worth, worth, rich, richer, wealth, wealthy",
  invest:
    "invest, invested, investing, investment, investments, which fund, best fund, portfolio, stock, stocks, share, shares, holding, holdings, funds, market, trading, gains, returns, dividends, profit, allocation, diversified, made on, make on, money on, lose, lost, losing",
  card: "frozen, freeze, unfreeze, expire, expires, lost my card, stolen",

  // What it wants to know about it.
  help: "help, what can you do, what else can you, what can i ask, what can you tell me, what do you know, how do you work, how does this work, get started, what is halcyon, is this real, use ai, who are you, who made you, what are you, what model, are you an ai, are you a bot, are you real, are you chatgpt, are you claude",
  status:
    "am i doing, how are things, how is everything, how is my money, my finances, summary, sum up, catch me up, should i know, should i do, i need to do, needs doing, needs attention, what is new, my attention, anything i should, anything unusual, anything wrong",
  advice:
    "should i buy, should i sell, should i invest, what should i buy, good investment, good time to, recommend, advice, predict, forecast, will the market, will my stocks, will my investments",
  afford:
    "afford, can i buy, could i buy, want to buy, can i get, could i get, can i spend, could i spend, should i spend, can i pay, enough for, enough money",
  compare:
    "compare, compared, comparison, versus, vs, v, than, difference, against, what changed, what went up, what went down",
  more: "more, less, higher, lower, worse, cheaper",
  why: "why, how come, what happened",
  usual: "usual, usually, normal, normally, average, typical, typically",
  rate: "a month, per month, each month, every month, monthly, a week, per week, each week, every week, weekly, a day, per day, each day, every day, daily, a year, per year, each year, every year, yearly, annually",
  trend:
    "over time, by month, month by month, which month, expensive month, cheapest month, trend, trends, going up, going down, changing",
  change:
    "change, changed, grow, grown, grew, go up, go down, gone up, gone down, went up, went down, rose, risen, fell, fallen",
  where: "where, what on, breakdown, break down, broken down, by category, categories",
  trim: "cut, cut back, cut down, can i save more, to save more, save money, save on, where can i save, how can i spend less, to spend less, reduce my spending, lower my spending",
  share: "percent, percentage, proportion, fraction, how much of my",
  place: "shop, shops, store, stores, place, places, merchant, merchants, restaurant, restaurants, who",
  most: "most, top, favorite, favourite",
  biggest: "biggest, largest, most expensive, priciest, highest, one thing, in one go, the most i, smallest, cheapest",
  often: "how often, how frequently, how regularly, how many times, how many",
  last: "last time, did i last, was i last, was my last, the last thing, the last one, the last purchase, the last payment, the last transaction",
  list: "show me, show, list, find, which ones, did i buy, have i bought, transaction, transactions, purchase, purchases, everything, latest, recent",
  charge: "charge, charged, what was that, what is that, what is this",
  pending: "pending",
  when: "when, until, how long",
}

export type Cue = keyof typeof CUES

const PHRASES = Object.entries(CUES).map(([cue, phrases]) => [cue as Cue, phrases.split(", ")] as const)

/** Every cue in some words. */
export const cuesIn = (words: string) =>
  new Set(PHRASES.filter(([, phrases]) => phrases.some((phrase) => words.includes(` ${phrase} `))).map(([cue]) => cue))

/** Words that name nothing. What is left of a question without them is a name: of a shop, a goal, a fund. */
const COMMON = new Set(
  "a about actually after again all almost already also always am amount an and another any anyone anything are around as ask at away bad be because been before being best better between big both but buy by call called came can card check come comes coming could credit current currently date day days debit did do does doing dollar dollars done down each either else end enough ever every everyone everything exactly far few figure figures for from fund get gets getting give go goes going gone good got had half has have having her here him his honestly how i if in into is it its just kind know last lately later let like likely little long look looking lot lots many may me mean might mine money month months much must my myself name need needed needs never new next no not nothing now number numbers of off old on once one only or other our out over overall own owned per percent percentage performing please possible pretty put quite rather ready really recently right roughly said same say second see seem seems set she should since so some someone something somewhere soon sort still stuff such sure take taken tell that the their them then there these they thing things think this those though through time times to today together tonight too total took transfer transferred transfers try two up us use used using very want wanted was way we week weeks well were what whatever whether which while whole whose will wish with within without wondering worst would year years yes yet you your"
    .split(" ")
    .concat(PHRASES.flatMap(([, phrases]) => phrases.join(" ").split(" ")))
    // What people call the assistant.
    .concat(APP_NAME.toLowerCase().split(" "))
)

export const isCommon = (word: string) => COMMON.has(word) || /[\d_$]/.test(word)

/**
 * More words that a question can do without, such as those that say how, how roughly or please. They are apart from the
 * common ones because something can be called by one, as a shop is Guess. Any other word is what a question is about and,
 * when it is nowhere in the data, the answer says that. A word it should not have minded goes here.
 */
const FILLER = new Set(
  `
  above accurate across activity actual add added addiction adding adds aggregate ah ahead along alright altogether
  amid among amounts anybody anyhow anymore anyway apart approx approximate approximately asap asked asking automatic
  automatically available ballpark barely basically become begin begun believe below besides beyond bigger bit bits
  boss briefly bring brings bro brought btw buck bucks buddy bunch burning ca calculate calendar careful certain
  certainly cheap cheers chunk circa clearly close closest combine combined comfortably commonly completely compute
  confirm consider constantly control cough coughed count counted counting couple crazy cumulative cumulatively
  curiosity curious d damn decide definitely describe despite detail details different directly disappear disappeared
  dished display dough drop dropped dude during earth easily easy employer ended ending entire entirely entirety
  especially essentially estimate estimated euro euros even eventually everybody everywhere exact except excluding
  expect expected expenditures explain extra fact fairly fancy fast feel fetch finally finance financial financially
  finish finished fix flowed follow forget forgot fork forked fortune frankly frequent fritter frittered full fully
  further furthest fyi geez general generally genuinely gimme gist gives giving god gonna gotta gotten grand great
  guess guesstimate habit habits haha hand handed happen happening happens happy hard hardly haul heap heaps hear
  heavy heck hell hello hey hi high history hit hmm honest hope hopefully hoping however huge huh idea immediately
  include included includes including individually info information insane inside instead interested interesting item
  items itself jeez job jobs kinda kindly kinds knew known knows laid large largely larger lay leave leaves leaving
  lemme lets literally living ll load loads lol looked looks love low lowdown main mainly major makes making man
  manage managed massive mate maximum maybe meant measure measures mention mere merely mind minimum minor minute
  moment moolah mostly near nearest nearly neither nice nobody nope nor nowadays obsession obviously occasionally odd
  offer oh ok okay omg order orders otherwise ought ours ourselves outgoing outlay outstanding overly overpriced
  overview pair pairs part parted particular partly paying perform performance performed perhaps period person
  personal personally piece plenty pls plus plz point portion possibly pound pounds precise precisely previous price
  prices pricey primarily probably progress progressed progressing proper pull purely question questions quick quickly
  quid racked rank ranked rare rarely re reach reached realistic realistically reason reasonably recap reckon
  recurring regarding regardless regular relatively remember remind report rest review ridiculous rough rundown
  running runs sad safely saw scheduled seeing seen seldom sense seriously shall shape shaping sheer shelled shortly
  shown silly simply single sir sit sits sitting situation size slightly small smaller snapshot solely somebody
  somehow sometime sometimes somewhat sorry sorta sorts special specific specifically spendings spends splash splashed
  split spree stack stand starting statement stay steadily stick strange strictly stupid suddenly summarise summarize
  suppose supposed supposedly tab taking talk talking tallied tally tasty technically telling tells terrible thank
  thanks theirs themselves thinks thought threw throughout thrown till tiny told ton tons totaled totalled totals
  toward towards tracking trending tried true truly trying turn turned turns type types u uh ultimately um under
  understand unfortunately unless unpaid upon ur usd value ve via view visit visits wait walk wanna wants wat ways
  weird whenever wherever whichever whoever whom whopping wild wise wo wonder worked working works worry wow write wtf
  yeah yep yo yours yourself
  `.match(/\S+/g)
)

export const isFiller = (word: string) => isCommon(word) || FILLER.has(word)

/** How a locale writes numbers: what goes between the thousands, and before the cents. People type any space and any apostrophe. */
function waysOf(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(1234567.8)
  const [group, decimal] = ["group", "decimal"].map((type) => {
    const mark = parts.find((part) => part.type === type)?.value
    return !mark ? "(?!)" : /\s/.test(mark) ? "\\s" : /['’]/.test(mark) ? "['’]" : `\\${mark}`
  })
  return {
    // Only where there are thousands on both sides of it: 2025 300 is a year and a number.
    thousands: new RegExp(`(?<=(?<!\\d)\\d{1,3}(?:${group}\\d{2,3})*)${group}(?=(?:\\d{2}${group})*\\d{3}(?!\\d))`, "g"),
    cents: new RegExp(`(?<=\\d)${decimal}(?=\\d)`, "g"),
  }
}
const here = waysOf(LOCALE)

/** Text with its numbers written plainly: "1.250,50", which is German, as 1250.50. */
export function plainNumbers(text: string, locale = LOCALE) {
  const { thousands, cents } = locale === LOCALE ? here : waysOf(locale)
  return text.replace(thousands, "").replace(cents, ".")
}

/**
 * A question with everything but its words taken away: lower case, no accents or punctuation, short
 * forms written out, and a space at each end, so that a word can be looked for as " word ".
 */
export function plain(text: string) {
  const words = plainNumbers(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/&/g, " and ")
    // Any currency's sign counts as a dollar's, and goes before its amount.
    .replace(/(\d[\d.]*)\s*\p{Sc}(?!\s*\d)/gu, "$$$1")
    .replace(/\p{Sc}/gu, "$$")
    .replace(/\b(what|how|when|where|who|that|it|there)'?s\b/g, "$1 is")
    .replace(/\b(do|does|did|is|are|was|were|has|have|had|ca|wo|would|could|should)n'?t\b/g, "$1 not")
    .replace(/\bi'?m\b/g, "i am")
    .replace(/\bi'?ve\b/g, "i have")
    // What is said in words that mean something else by themselves.
    .replace(/\bmost recent(ly)?\b/g, "last")
    .replace(/\b(bring|brought|take|took) (home|in)\b/g, "earn")
    .replace(/'s\b/g, "")
    // A full stop, a slash or a hyphen stays only inside a number or a date.
    .replace(/(?<!\d)[./-]|[./-](?!\d)/g, " ")
    .replace(/[^a-z0-9$./-]+/g, " ")
  return ` ${words.trim()} `
}

/** How many letters to add, drop, change or swap to make one word of the other. */
function slips(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i || j))
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const changed = rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      const swapped =
        i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? rows[i - 2][j - 2] + 1 : Infinity
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, changed, swapped)
    }
  }
  return rows[a.length][b.length]
}

/** A word as it was probably meant: "novemeber" is November, when November is one of the words it could be. */
export function spelled(word: string, known: string[]) {
  if (word.length < 6 || isCommon(word) || known.includes(word)) return word
  const allowed = word.length < 10 ? 1 : 2
  return known.find((each) => each.length >= 6 && slips(word, each) <= allowed) ?? word
}

/** Whether two words are forms of one: "dentist" and "dental", "books" and "book". */
export function alike(a: string, b: string) {
  if (a === b) return true
  let same = 0
  while (same < a.length && a[same] === b[same]) same++
  return same >= 4 && a.length - same <= 3 && b.length - same <= 3
}
