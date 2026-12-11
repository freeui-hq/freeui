import { describe, expect, test } from "vitest"

import { narrowed } from "@/components/app/transactions/narrowed"
import { answer, starters } from "@/lib/assistant/answer"
import { SPENDING } from "@/lib/categories"
import { movedBy } from "@/lib/finance/accounts"
import { balanceOn, cashOn, lastDays, netWorthHistory, netWorthOn, owedOn, weekly } from "@/lib/finance/balances"
import { nextUnpaid, occurrences, upcomingBills, yearlyCost } from "@/lib/finance/bills"
import { daysBetween, sameDay } from "@/lib/finance/dates"
import { goalOutlook, goalTotals } from "@/lib/finance/goals"
import { investedOn } from "@/lib/finance/investments"
import { positions } from "@/lib/finance/portfolio"
import { totalsIn } from "@/lib/finance/reports"
import { cents, sum } from "@/lib/finance/money"
import { billTotals, leftToSpend, monthlyAsked, usualSpending } from "@/lib/finance/planning"
import { sample } from "@/lib/finance/sample"
import {
  budgetsFor,
  cashFlow,
  costOf,
  earnedIn,
  isSpending,
  merchants,
  spentIn,
} from "@/lib/finance/spending"
import type { Account, Goal, Recurring, State, Transaction } from "@/lib/finance/types"
import { formatDate, formatMoney, formatPercent, formatWhole } from "@/lib/format"

import { aState } from "./a-state"

/*
 * What people ask, the way they put it, and what the answer has to say. Every figure is worked out
 * here from lib/finance, so an answer that disagrees with a page fails. To teach the assistant
 * something, start with a line here.
 */

const { transactions, goals } = sample
const [OCT, NOV, DEC] = ["2026-10", "2026-11", "2026-12"] as const

const spent = (month: string, category?: string) => formatMoney(spentIn(transactions, month, category))

type Test = (t: Transaction) => boolean
const on =
  (...categories: string[]): Test =>
  (t) =>
    categories.includes(t.category)
const at =
  (merchant: string): Test =>
  (t) =>
    (t.merchant ?? t.description) === merchant
const spending = (from: string, to: string, which: Test = () => true) =>
  transactions.filter((t) => isSpending(t) && t.date >= from && t.date <= to && which(t))
/** What was spent from one day to another, on some of it. */
const cost = (from: string, to: string, which?: Test) => formatMoney(costOf(spending(from, to, which)))
/** What a category comes to in an average month of the last six. */
const monthly = (category: string) => formatMoney(cents(costOf(spending("2026-06-01", "2026-11-30", on(category))) / 6))

const checking = balanceOn(sample, "checking")
const owed = formatMoney(owedOn(sample))
/** What is to pay in thirty days, and what of that comes out of checking. */
const due = sum(upcomingBills(sample).map((bill) => bill.amount))
const fromChecking = sum(
  upcomingBills(sample)
    .filter((bill) => bill.recurring.account === "checking")
    .map((bill) => bill.amount)
)
const { left, perDay, setAside } = leftToSpend(sample)
const goal = (id: string) => goals.find((each) => each.id === id)!
const reached = (id: string) => formatDate(goalOutlook(goal(id), sample.today).reachedBy!, "monthYear")
const gained = sum(positions(sample).map((position) => position.gain))
const kept = (months: { income: number; spending: number }[]) =>
  sum(months.map((month) => month.income - month.spending))
const keptIn = (from: string, to: string) => totalsIn(transactions, { from, to }).kept
const lastMonth = cashFlow(sample).slice(-1)
const halfYear = cashFlow(sample).slice(-6)
/** As the overview's headline has it. */
const worth = weekly(lastDays(netWorthHistory(sample), daysBetween(sameDay(sample.today, -6), sample.today)))
const earnedThisYear = sum(
  transactions.filter((t) => t.category === "Income" && t.date >= "2026-01-01").map((t) => t.amount)
)

const QUESTIONS: Record<string, [question: string, ...says: string[]][]> = {
  "what was spent": [
    ["How much did I spend on dining in November?", "dining", "in November", spent(NOV, "Dining")],
    ["how much have i spent on groceries this month", "groceries", "this month", spent(DEC, "Groceries")],
    ["What did I spend last month?", "in November", spent(NOV)],
    ["whats my spending this month", spent(DEC)],
    ["total spending in october?", "in October", spent(OCT)],
    ["nov dining", "dining", spent(NOV, "Dining")],
    ["How much went on takeout last month", "dining", spent(NOV, "Dining")],
    ["how much did eating out cost me in july", "in July", spent("2026-07", "Dining")],
    [
      "What have I spent on food this year?",
      "groceries and dining",
      cost("2026-01-01", sample.today, on("Groceries", "Dining")),
    ],
    ["how much did i spend on grocieries in novemeber", "groceries", "in November", spent(NOV, "Groceries")],
    [
      "How much did I spend at Juniper Market in November?",
      "Juniper Market",
      cost("2026-11-01", "2026-11-30", at("Juniper Market")),
    ],
    ["how much at juniper this year", "Juniper Market", cost("2026-01-01", sample.today, at("Juniper Market"))],
    ["What did coffee cost me last month?", "Lantern Coffee", cost("2026-11-01", "2026-11-30", at("Lantern Coffee"))],
    ["how much was the dentist", "Brightsmile Dental", "$640.00"],
    [
      "What did I spend at Café Mirabel last month",
      "Café Mirabel",
      cost("2026-11-01", "2026-11-30", at("Café Mirabel")),
    ],
    ["What did I spend yesterday?", "yesterday", "$23.99"],
    ["how much have I spent today?", "today", cost(sample.today, sample.today)],
    ["spending last week", "last week", cost("2026-11-29", "2026-12-05")],
    ["How much have I spent since October?", "since October", cost("2026-10-01", sample.today)],
    ["How much did I spend between June and August?", "June", "August", cost("2026-06-01", "2026-08-31")],
    ["What did the last 3 months cost me?", "September", "November", cost("2026-09-01", "2026-11-30")],
    ["how much did we spend over the summer", cost("2026-06-01", "2026-08-31")],
    ["How much did I spend in the second quarter?", cost("2026-04-01", "2026-06-30")],
    ["How much did I spend last December?", "December 2025", spent("2025-12")],
    [
      "How much did I put on my card in November?",
      "card",
      cost("2026-11-01", "2026-11-30", (t) => t.account === "card"),
    ],
    ["Did I spend anything on travel this month?", "nothing", "travel"],
    ["how much have i spent on presents", "presents", "$253.14"],
    ["How much was my desk?", "Harbor Home", "$318.60", "April 22"],
    ["How much did I spend on Black Friday?", "Harbor Home", "$264.50"],
    ["How much do I spend on groceries a month?", "groceries", "a month", monthly("Groceries")],
    ["What do I usually spend on eating out?", "dining", monthly("Dining")],
    [
      "how much do I spend a week on groceries",
      "a week",
      formatMoney(cents((costOf(spending("2026-06-01", "2026-11-30", on("Groceries"))) / 183) * 7)),
    ],
    ["How much did I spend in October and November?", "October and November", cost("2026-10-01", "2026-11-30")],
    ["what did I spend between november 1 and november 15", cost("2026-11-01", "2026-11-15")],
    [
      "how much did I spend last month not counting rent",
      "everything but rent",
      cost("2026-11-01", "2026-11-30", (t) => t.category !== "Housing"),
    ],
    ["did I spend more than $1000 on dining in november", "No", spent(NOV, "Dining")],
    ["Did I spend over $500 on groceries in October?", "Yes", spent(OCT, "Groceries")],
    ["How much did I spend on Christmas presents?", "$253.14"],
    ["How much did the rain jacket cost?", "$156.00", "$148.00"],
    ["november summary", spent(NOV)],
    ["how much money did I waste on coffee", "Lantern Coffee", cost("2026-01-01", sample.today, at("Lantern Coffee"))],
    ["how much have I paid in rent this year", "on rent", cost("2026-01-01", sample.today, on("Housing"))],
    ["what was I charged on november 27", cost("2026-11-27", "2026-11-27")],
    [
      "how much do I spend on average per day",
      "a day",
      formatMoney(cents(costOf(spending("2026-06-01", "2026-11-30")) / 183)),
    ],
    [
      "how much did I spend per month this year",
      "a month",
      formatMoney(cents(costOf(spending("2026-01-01", "2026-11-30")) / 11)),
    ],
    [
      "how much did I spend a day in november",
      "a day in November",
      formatMoney(cents(spentIn(transactions, NOV) / 30)),
    ],
    ["what did I spend in march, april and may", "from March to May", cost("2026-03-01", "2026-05-31")],
    ["jan to mar", "from January to March", cost("2026-01-01", "2026-03-31")],
    ["how much have I spent since the summer", "since June", cost("2026-06-01", sample.today)],
    ["how much did I spend before november", "before November", cost("2025-12-01", "2026-10-31")],
    ["how much have I spent after october", "after October", cost("2026-11-01", sample.today)],
    ["how much goes out every month", "a month", formatMoney(cents(costOf(spending("2026-06-01", "2026-11-30")) / 6))],
    ["how much did I spend a day in october", "a day in October", formatMoney(cents(spentIn(transactions, OCT) / 31))],
    // The jacket that went back is not a purchase.
    ["how much did I spend on shopping in november", spent(NOV, "Shopping"), "over 3 purchases"],
    ["how much did the trip cost", "on travel this year", cost("2026-01-01", sample.today, on("Travel"))],
    ["what were my flights home", "on travel this year", cost("2026-01-01", sample.today, on("Travel"))],
    [
      "how much did I spend on coffee and groceries last month",
      "on groceries and at Lantern Coffee",
      cost("2026-11-01", "2026-11-30", (t) => on("Groceries")(t) || at("Lantern Coffee")(t)),
    ],
    ["what did I spend in the first week of december", cost("2026-12-01", "2026-12-07")],
    ["how much did I spend between the 1st and the 5th", cost("2026-12-01", "2026-12-05")],
    ["how much have I spent since my last paycheck", "since", cost("2026-12-01", sample.today)],
    ["how much did I spend two months ago", "in October", spent(OCT)],
    ["how much did I spend in the last 30 days", "in the last 30 days", cost("2026-11-10", sample.today)],
    ["How much did I spend between October and now?", "since October", cost("2026-10-01", sample.today)],
  ],

  "one time against another": [
    [
      "Did I spend more in November than in October?",
      "less",
      spent(NOV),
      spent(OCT),
      formatMoney(spentIn(transactions, OCT) - spentIn(transactions, NOV)),
    ],
    ["compare october and november", spent(NOV), spent(OCT)],
    ["How did October compare with the month before?", "in October than in September", spent(OCT), spent("2026-09")],
    [
      "Did I spend more on dining last week than the week before?",
      "last week than",
      cost("2026-11-29", "2026-12-05", on("Dining")),
      cost("2026-11-22", "2026-11-28", on("Dining")),
    ],
    ["Compare this month with last month", spent(DEC), cost("2026-11-01", "2026-11-09")],
    [
      "how does dining this month compare to last month?",
      spent(DEC, "Dining"),
      cost("2026-11-01", "2026-11-09", on("Dining")),
    ],
    ["Am I spending more on dining than usual?", "dining", spent(DEC, "Dining")],
    [
      "Did I spend more on groceries or eating out in November?",
      "groceries",
      spent(NOV, "Groceries"),
      spent(NOV, "Dining"),
    ],
    ["Why was October so expensive?", "October", "health", spent(OCT), spent("2026-09")],
    ["why did i spend so much last month", "November", spent(NOV)],
    ["Did I spend less than in October?", "less", spent(DEC), cost("2026-10-01", "2026-10-09")],
    ["how does dining compare to last month", spent(DEC, "Dining"), cost("2026-11-01", "2026-11-09", on("Dining"))],
    ["which category went up the most", "travel", spent(NOV, "Travel")],
    ["What was my most expensive month?", "October", spent(OCT)],
    ["whats the most ive spent in a month", "October", spent(OCT)],
    ["what's my rent as a percentage of my pay", "you earned in November", "$2,150.00"],
    [
      "what percentage of my income goes to rent",
      "went on rent",
      "$2,150.00",
      formatPercent(2150 / earnedIn(transactions, NOV)),
    ],
    [
      "how much of my salary goes on rent and food",
      "on groceries, dining, and rent",
      cost("2026-11-01", "2026-11-30", on("Groceries", "Dining", "Housing")),
    ],
    ["is october or november higher", "less in November than in October", spent(NOV), spent(OCT)],
    [
      "dining last month and groceries this month",
      `You spent **${spent(NOV, "Dining")}** on dining in November`,
      `you have spent **${spent(DEC, "Groceries")}** on groceries so far this month`,
    ],
    [
      "Did I spend more at Linden & Co in September than on travel and shopping in November?",
      `**${cost("2026-09-01", "2026-09-30", at("Linden & Co"))}** at Linden & Co in September`,
      `**${cost("2026-11-01", "2026-11-30", on("Travel", "Shopping"))}** on travel and shopping in November`,
    ],
    ["dining and groceries in october and november", cost("2026-10-01", "2026-11-30", on("Dining", "Groceries"))],
    [
      "coffee or groceries?",
      "more on groceries",
      spent(NOV, "Groceries"),
      cost("2026-11-01", "2026-11-30", at("Lantern Coffee")),
    ],
    ["is my dining spending normal", "usual", spent(DEC, "Dining")],
    ["what went up?", "travel", spent(NOV), spent(OCT)],
    ["what changed since last month", spent(DEC), cost("2026-11-01", "2026-11-09")],
    [
      "more on coffee or cabs?",
      cost("2026-11-01", "2026-11-30", at("Lantern Coffee")),
      cost("2026-11-01", "2026-11-30", at("Cove Cabs")),
    ],
    [
      "how much of my spending is groceries",
      spent(NOV, "Groceries"),
      formatPercent(spentIn(transactions, NOV, "Groceries") / spentIn(transactions, NOV)),
    ],
    ["Which was worse, October or November?", "less in November than in October", spent(NOV), spent(OCT)],
    ["Has my power bill gone up?", "more", "in November than in October", "$88.12", "$79.65"],
    ["Is my rent going up?", "as they did in the three before", "$2,150.00"],
    [
      "is my spending going up?",
      "up from",
      formatMoney(cents(costOf(spending("2026-09-01", "2026-11-30")) / 3)),
      formatMoney(cents(costOf(spending("2026-06-01", "2026-08-31")) / 3)),
    ],
  ],

  "the most and the biggest": [
    ["What was my biggest purchase this year?", "Seaview Lodge", "$712.00", "July 18"],
    ["biggest purchases in november", "Skylark Air", "$586.40", "Harbor Home", "$264.50"],
    ["What's the most expensive thing I bought in april", "Harbor Home", "$318.60"],
    ["top 3 purchases last month", "Skylark Air", "Harbor Home", "Northpeak Outfitters"],
    ["where did my paycheck go", "housing", spent(NOV)],
    ["Where does my money go?", "housing", spent(NOV, "Housing"), spent(NOV)],
    ["what did I spend the most on in October?", "housing", "health", spent(OCT, "Health")],
    ["spending by category", "housing"],
    ["what's my biggest expense", "housing"],
    ["how can I save more?", "housing", spent(NOV)],
    ["what can I cut?", "housing", spent(NOV)],
    ["what's the most I've ever spent", "Seaview Lodge", "$712.00"],
    ["what's the most I've spent on dining", "Your biggest purchase on dining", "Maple & Rye", "$96.50"],
    ["what's the cheapest thing I bought this month", "Lantern Coffee", "$4.89"],
    [
      "Which shops do I spend the most at?",
      "Juniper Market",
      formatMoney(merchants(spending("2026-01-01", sample.today, at("Juniper Market")))[0]!.amount),
    ],
    ["Where do I eat out the most?", merchants(spending("2026-01-01", sample.today, on("Dining")))[0]!.name],
    ["what's my favorite restaurant", merchants(spending("2026-01-01", sample.today, on("Dining")))[0]!.name],
    ["where do I get coffee", "Lantern Coffee"],
  ],

  "when and how often": [
    ["How often do I go to Lantern Coffee?", `${spending("2026-01-01", sample.today, at("Lantern Coffee")).length} times`],
    ["How many times did I eat out in November?", `${spending("2026-11-01", "2026-11-30", on("Dining")).length} times`],
    ["When did I last go to Juniper Market?", "December 5", "$111.05"],
    ["What did I buy on November 27?", "November 27", cost("2026-11-27", "2026-11-27")],
    ["Show me everything over $200 in November", "$200", cost("2026-11-01", "2026-11-30", (t) => t.amount < -200)],
    ["What is still pending?", "3", cost("2026-12-01", sample.today, (t) => t.status === "pending")],
    ["Does Hana owe me anything?", "Juniper Market", "$131.09"],
    ["What was that $264.50 charge?", "Harbor Home", "November 27"],
    ["when did I last pay the phone bill", "November 28", "$45.00"],
    [
      "what's my average grocery trip",
      "a time",
      formatMoney(
        cents(
          costOf(spending("2026-01-01", sample.today, on("Groceries"))) / spending("2026-01-01", sample.today, on("Groceries")).length
        )
      ),
    ],
    ["Show me everything under $5", cost("2025-12-01", sample.today, (t) => t.amount < 0 && t.amount > -5)],
    ["when was the last time I flew", "Skylark Air", "November 12"],
    ["how many transactions do I have this year", `${spending("2026-01-01", sample.today, (t) => t.amount < 0).length} times`],
    ["what was my last purchase", "The last", "Wednesday, December 9"],
    ["What's the most recent thing I bought?", "The last", "Wednesday, December 9"],
    ["How frequently do I eat out?", `${spending("2026-01-01", sample.today, on("Dining")).length} times`],
  ],

  bills: [
    ["What bills are coming up?", "in the next 30 days", formatMoney(due), "Kestrel Fitness", "overdue"],
    ["what do i still have to pay this month", "Kestrel Fitness"],
    ["Is anything overdue?", "Kestrel Fitness", "$39.00"],
    ["When is my rent due?", "January 1", "$2,150.00"],
    ["Did I pay rent?", "Yes", "December 1"],
    ["Have I paid the gym?", "No", "Kestrel Fitness", "$39.00"],
    ["whats due this week", "3 payments", "Kestrel Fitness", "Northline Transit", "$202.00"],
    ["what bills are due next week?", "next week", "Seabright Insurance", "$128.00"],
    ["What's due tomorrow?", "tomorrow", "Northline Transit", "$98.00"],
    ["bills in january", "January 2027", "Rent"],
    ["what did I pay in bills last month", "November"],
    ["How much are my bills a month?", formatMoney(yearlyCost(sample, "bill") / 12)],
    ["What do I have to pay before payday?", "$330.00"],
    ["When is my phone bill due", "Orbit Mobile", "December 28", "$45.00"],
    ["When is my credit card due?", "December 20", owed],
    ["How much was the power bill in October?", "Brightwater Utilities", "$79.65"],
    ["what's due by friday", "by Friday, December 11", "$137.00"],
    ["is anything due on saturday", "Harbor Fiber", "$65.00"],
    ["what are my fixed costs", formatMoney(yearlyCost(sample, "bill") / 12)],
    ["when is my card paid", "December 20", owed],
    ["do i have enough to pay my bills", "enough", formatMoney(checking), formatMoney(due), formatMoney(fromChecking)],
    ["will I run out of money?", "enough", formatMoney(checking), formatMoney(cents(checking - fromChecking))],
    ["Who do I have to pay?", "Kestrel Fitness"],
    ["what's my biggest bill", "rent", "$2,150.00"],
    ["do I have enough for rent?", "Rent", "enough", formatMoney(checking)],
    ["how much do I pay for internet", "Harbor Fiber", "$65.00"],
    ["when does my music subscription renew", "Cadence Music", "December 24", "your card"],
  ],

  "what is left": [
    ["How much is left this month?", formatMoney(left), formatMoney(perDay), `${formatMoney(setAside)}** set aside for bills`],
    ["how much do i have left to spend", formatMoney(left)],
    ["how much do I have to live on until payday", formatMoney(left)],
    ["How much can I spend today?", formatMoney(perDay)],
    ["What's left in my dining budget?", "dining", formatMoney(cents(380 - spentIn(transactions, DEC, "Dining")))],
    ["Am I over budget?", "No", formatMoney(left)],
    ["did I stick to my budget in november", "over on shopping", "travel"],
    ["Did I go over budget last month?", "shopping", "travel"],
    ["What's my budget for groceries?", "groceries", formatWhole(650)],
  ],

  "can I afford it": [
    ["Can I afford a $400 desk?", "Yes", formatMoney(left)],
    ["Can I afford a 400 € desk?", "Yes", formatMoney(left)],
    ["Can I afford a £400 desk?", "Yes", formatMoney(left)],
    ["can i buy a 1200 dollar laptop", "Yes"],
    ["Could I spend 3k on a holiday?", formatMoney(cents(3000 - left)), formatMoney(cents(checking - fromChecking - 3000))],
    ["Can I afford a $30,000 car?", "No", formatMoney(cents(30000 - (checking - fromChecking)))],
    [
      "can i spend $350 on dinner tonight",
      "dining",
      formatMoney(cents(350 - (380 - spentIn(transactions, DEC, "Dining")))),
    ],
    ["Can I afford a holiday?", "how much"],
    ["I want to buy a $700 bike", "Yes", formatMoney(cents(checking - fromChecking - 700))],
    ["is 200 dollars for shoes ok", "Yes"],
    ["is it ok to spend $80 on shoes", "Yes", formatMoney(cents(checking - fromChecking - 80))],
    ["would $1200 be too much for a laptop", "It fits", formatMoney(left)],
    ["can I afford a new phone", "how much"],
    ["can I afford $50 a month for a class?", "Yes", "$600.00"],
    ["can I afford $900 a month for a car", "Only by saving less"],
    ["can I afford $2,000 a month for a car", "No"],
  ],

  goals: [
    ["When will I reach my Lisbon goal?", "Two weeks in Lisbon", reached("lisbon"), formatWhole(2730)],
    ["How are my goals doing?", formatMoney(goalTotals(sample).saved), "A bike for the commute"],
    ["Am I on track for the bike?", "No", reached("bike"), "$162.50"],
    ["How much more do I need for Lisbon?", formatWhole(1470)],
    ["when can i buy a place of our own", reached("home")],
    [
      "What if I saved $800 a month for the home?",
      "$800",
      formatDate(goalOutlook({ ...goal("home"), monthly: 800 }, sample.today).reachedBy!, "monthYear"),
    ],
    ["How much of my savings has no goal?", formatMoney(goalTotals(sample).unassigned)],
    ["how long until I can buy a house", "A place of our own", reached("home")],
    [
      "What if I saved $100 more a month for the bike?",
      "$250",
      formatDate(goalOutlook({ ...goal("bike"), monthly: 250 }, sample.today).reachedBy!, "monthYear"),
    ],
    [
      "what if I put 300 toward the bike",
      "$300",
      formatDate(goalOutlook({ ...goal("bike"), monthly: 300 }, sample.today).reachedBy!, "monthYear"),
    ],
  ],

  "what there is": [
    [
      "What's my net worth?",
      formatMoney(netWorthOn(sample)),
      formatMoney(cents(worth.at(-1)!.value - worth[0]!.value)),
    ],
    [
      "How has my net worth changed this year?",
      formatMoney(netWorthOn(sample)),
      formatMoney(cents(netWorthOn(sample) - netWorthOn(sample, "2025-12-31"))),
    ],
    ["what was my net worth in june", "June", formatMoney(netWorthOn(sample, "2026-06-30"))],
    ["How much money do I have?", formatMoney(cashOn(sample)), formatMoney(checking)],
    ["how much is in my savings", formatMoney(balanceOn(sample, "savings"))],
    ["checking balance", formatMoney(checking)],
    ["What do I owe on my card?", owed, "December 20"],
    ["How much credit do I have left?", formatMoney(cents(8000 - owedOn(sample)))],
    [
      "How much interest have I earned this year?",
      "4.2%",
      formatMoney(
        sum(transactions.filter((t) => t.description === "Savings interest" && t.date >= "2026").map((t) => t.amount))
      ),
    ],
    ["Is my debit card frozen?", "Yes", "7730"],
    ["how much is my brokerage account worth", formatMoney(investedOn(sample))],
    ["what was I worth a year ago", "Dec 9, 2025", formatMoney(netWorthOn(sample, "2025-12-09"))],
    ["how much have I saved", formatMoney(balanceOn(sample, "savings"))],
    ["how much did I put in savings last month", "$1,285.62"],
    ["How much did I transfer to savings last month?", "$1,285.62"],
    ["how much have I moved to savings", "this year", "$15,097.72"],
    ["how much cash do I have left", formatMoney(cashOn(sample))],
    [
      "how much money did I have in june",
      "June",
      formatMoney(cashOn(sample, "2026-06-30")),
      formatMoney(netWorthOn(sample, "2026-06-30")),
    ],
    ["what is my biggest asset", formatMoney(netWorthOn(sample))],
  ],

  investments: [
    ["How are my investments doing?", formatMoney(investedOn(sample)), formatMoney(gained)],
    ["How is Kite doing?", "Kite Labs", "$9,484.80", "$3,244.80"],
    ["what's my best stock", "Kite Labs"],
    ["how much did Kite make me", "Kite Labs", "$3,244.80"],
    ["Which of my shares are losing money?", "Lumio"],
    ["How many shares of Fernhill do I own?", "140", "Fernhill"],
    ["What's Northpeak trading at?", "$48.72"],
    ["Do I own any Tidewater?", "not own", "$112.36"],
    ["Should I sell Lumio?", "advice", "Lumio"],
    ["did my stocks go up today?", formatMoney(cents(investedOn(sample) - investedOn(sample, "2026-12-08")))],
    ["how's my bond fund doing", "Global Bond Fund", "25%"],
    ["will the market go up next year?", "advice"],
  ],

  subscriptions: [
    ["What subscriptions do I have?", "Lumio TV", "Cadence Music", formatMoney(cents(yearlyCost(sample, "subscription") / 12))],
    ["how much do my subs cost a year", formatMoney(yearlyCost(sample, "subscription"))],
  ],

  pay: [
    ["When do I get paid?", "December 15", "$2,650.00", "Fernhill"],
    ["how long until payday", "6 days"],
    ["how much did i earn this year", formatMoney(earnedThisYear)],
    ["What's my salary?", "$5,300.00"],
    ["Did I get paid this month?", "Yes", "December 1"],
    ["How much did I make in March?", formatMoney(earnedIn(transactions, "2026-03")), "$4,000.00"],
    ["how much came in last month", formatMoney(earnedIn(transactions, NOV))],
    ["when did I last get paid", "December 1", "$2,650.00"],
    ["did I get my paycheck?", "Yes", "December 1"],
    ["did I get paid in november", "Yes", "November 16"],
    ["how much will I get paid", "December 15", "$2,650.00"],
    ["how often do I get paid", "twice a month"],
    ["how much will I earn next month", "$5,300.00"],
    ["What's my take home pay?", "$5,300.00"],
    ["How much did I bring in last month?", formatMoney(earnedIn(transactions, NOV))],
    ["Did I earn more in October or November?", formatMoney(earnedIn(transactions, OCT)), formatMoney(earnedIn(transactions, NOV))],
  ],

  "what is kept": [
    [
      "How much did I save last month?",
      formatMoney(kept(lastMonth)),
      formatPercent(kept(lastMonth) / lastMonth[0]!.income),
    ],
    ["What's my savings rate?", formatMoney(kept(halfYear)), "23%"],
    ["Do I spend more than I earn?", "No"],
    // To the day, as in Reports, and not by whole months.
    ["How much did I save last week?", "last week", formatMoney(keptIn("2026-11-29", "2026-12-05"))],
    ["How much did I save this year?", "this year", formatMoney(keptIn("2026-01-01", sample.today))],
    ["What did I save since October?", "since October", formatMoney(keptIn("2026-10-01", sample.today))],
    [
      "did I save more in november than october",
      formatMoney(kept(cashFlow(sample).slice(-2, -1))),
      formatMoney(kept(lastMonth)),
    ],
    [
      "which month did I save the most",
      "March",
      formatMoney(Math.max(...cashFlow(sample).map((month) => kept([month])))),
    ],
    [
      "how long will it take to save $5,000?",
      formatMoney(cents(kept(halfYear) / 6)),
      `${Math.ceil(5000 / (kept(halfYear) / 6))} months`,
    ],
  ],

  "the whole of it": [
    ["How am I doing?", formatMoney(left), formatMoney(netWorthOn(sample)), "Kestrel Fitness"],
    ["anything i should look at", "Kestrel Fitness"],
    ["am I doing ok?", formatMoney(left)],
    ["anything I need to do?", "Kestrel Fitness"],
  ],
}

for (const [about, cases] of Object.entries(QUESTIONS)) {
  describe(about, () => {
    test.each(cases)("%s", (question, ...says) => {
      const { text } = answer([question], sample)
      for (const words of says) expect(text).toContain(words)
    })
  })
}

describe("what it does not know, it says", () => {
  const figures = /\$\d/

  test.each([
    ["How much did I spend on pets?", "pets"],
    ["what did i spend at Northwind Traders last month", "northwind traders"],
    ["When will I reach my Paris goal?", "paris"],
    ["When is my water bill due?", "water"],
    ["What's left in my pets budget?", "pets"],
    ["How much is in my pension?", "pension"],
    ["how much on uber this month", "uber"],
    // A shop or a thing, wherever it is put.
    ["How much did I pay Netflix in November?", "netflix"],
    ["How much was parking in November?", "parking"],
    ["How much did parking cost last month?", "parking"],
    ["how much did i spend parking in november", "parking"],
    ["what did haircuts cost me in november", "haircuts"],
    ["how much were haircuts this month", "haircuts"],
    ["How much was childcare last month?", "childcare"],
    ["How much does Spotify cost a month?", "spotify"],
    ["How much was my Uber to the airport last month?", "uber"],
    ["how much did the plumber charge me last month", "plumber"],
    ["How much petrol do I buy a month?", "petrol"],
    ["how much did i donate this year", "donate"],
    ["How much did I give to charity this year?", "charity"],
    ["What percentage of my income goes to charity?", "charity"],
    ["How often do I go to Starbucks?", "starbucks"],
    ["What was my biggest Amazon purchase?", "amazon"],
    ["Is my Uber spending going up?", "uber"],
    ["How much did I spend on my bike?", "bike"],
    ["haircuts", "haircuts"],
    ["netflix last month", "netflix"],
    // One called by words that mean something else.
    ["How much did I spend at Best Buy?", "best buy"],
    ["How much did I spend on stocks?", "stocks"],
    ["how much did I spend in cash last month", "cash"],
    // Beside something that is there.
    ["How much did I spend on groceries at Costco in November?", "costco"],
    ["How much did I spend on Starbucks coffee?", "starbucks coffee"],
    ["How much was my Netflix subscription in November?", "netflix"],
    ["How much did I spend at Home Depot?", "home depot"],
    ["Did I spend more on dining or Uber?", "uber"],
    ["haircuts vs groceries", "haircuts"],
    ["how much did I put on my card at costco", "costco"],
    // In questions about something else.
    ["Have I paid Netflix?", "netflix"],
    ["Did Etsy pay me last month?", "etsy"],
    ["How much did I earn from Uber this year?", "uber"],
    ["When is Netflix due?", "netflix"],
    ["Do I have a Netflix subscription?", "netflix"],
    ["How much do I owe Dave?", "dave"],
    ["What's my car worth?", "car"],
    ["What's Apple trading at?", "apple"],
    ["Is my Chase card frozen?", "chase"],
    ["How much did I save at Costco last month?", "costco"],
  ])("%s", (question, name) => {
    const { text } = answer([question], sample)
    expect(text.toLowerCase()).toContain(`could not find “${name}”`)
    expect(text).not.toMatch(figures)
  })

  test.each([
    "What's the weather like?",
    "What's my credit score?",
    "asdf qwer",
    "Who won the game last night?",
    "who owes me money",
    "weekends vs weekdays",
    "what's my account number",
    "when was the last time I went skiing",
    "How much is my house worth?",
  ])("%s", (question) => {
    const { text, next } = answer([question], sample)
    expect(text).not.toMatch(figures)
    expect(text).toMatch(/do not (know|have)/)
    expect(next.length).toBeGreaterThan(0)
  })

  test("a time before the first transaction, or after the last", () => {
    for (const question of [
      "How much did I spend in 2024?",
      "What did I spend on dining in March 2025?",
      "How much did I earn in 2024?",
      "How much interest did I earn in 2024?",
      "How much did I save in 2024?",
      "What bills did I pay in 2024?",
      "How did my investments do in 2024?",
    ]) {
      const { text } = answer([question], sample)
      expect(text).toContain("Dec 1, 2025")
      expect(text).not.toMatch(figures)
    }
    expect(answer(["How much did I spend last year?"], sample).text).toContain("Dec 1, 2025")
    expect(answer(["How much will I spend in March 2027?"], sample).text).toContain("has not")
  })

  test("what is to come", () => {
    for (const question of [
      "How much interest will I earn next year?",
      "When will I have $30,000 in savings?",
      "What will my net worth be next year?",
    ]) {
      expect(answer([question], sample).text, question).toContain("cannot see ahead")
    }
  })

  test("whether to buy or sell", () => {
    expect(answer(["Should I buy more Kite?"], sample).text).toContain("advice")
  })

  test("a state with nothing in it", () => {
    const empty: State = {
      ...sample,
      accounts: [],
      transactions: [],
      recurring: [],
      goals: [],
      limits: {},
      cards: [],
      securities: [],
      holdings: [],
      prices: { days: [], closes: {} },
    }
    for (const [question] of Object.values(QUESTIONS).flat()) {
      expect(answer([question], empty).text, question).not.toMatch(/NaN|undefined|null|Infinity/)
    }
    expect(answer(["How are my goals doing?"], empty).text).toContain("no goals")
  })
})

describe("a word that it can do without, it does without", () => {
  const SAME = {
    "How much did I spend in November?": [
      "How much did I splurge in November?",
      "Roughly how much did I spend in November?",
      "how much did I spend altogether in november, approximately?",
      "hey, how much did i spend in november pls",
      "Just out of curiosity, how much did I actually end up spending in November?",
      "Honestly how much did I blow in November lol",
      "How much $$$ did I burn through in November?",
      "What were my outgoings in November?",
      "Give me a quick rundown of November",
      "How much would you say I spent in the entire month of November?",
      "Could you possibly work out what I spent in November for me?",
    ],
    "How much did I spend on dining in November?": [
      "how much did I splurge on fancy dining in november",
      "Any idea how much I spent on dining in November?",
      "What's the exact amount I spent on dining in November?",
      "How much has all that overpriced dining set me back in November?",
      "Calculate my dining for November",
    ],
    "How much have I spent this year?": ["How much did I spend the whole year?", "So how much did I spend this calendar year?"],
    "Where does my money go?": ["Where on earth does all my money go?", "Can you split my spending by category?"],
    "How much is left this month?": ["How much money is left for the rest of the month?"],
    "How much did I spend at Lantern Coffee?": ["How much does my coffee habit cost me?"],
    "How are my goals doing?": ["How are my goals progressing?"],
  }
  test.each(Object.entries(SAME).flatMap(([question, others]) => others.map((other) => [other, question] as const)))(
    "%s",
    (other, question) => expect(answer([other], sample).text).toBe(answer([question], sample).text)
  )

  test("unless that is what a shop is called", () => {
    const guess = { ...transactions[0]!, id: "new", description: "Guess", category: "Shopping" as const, amount: -81 }
    const more: State = { ...sample, transactions: [guess, ...transactions] }
    expect(answer(["How much did I spend at Guess?"], more).text).toContain("$81.00")
  })
})

test("part of a name is enough to find something by", () => {
  const own: State = {
    ...sample,
    accounts: [{ id: "daily", name: "Chase checking", kind: "checking", opening: 640 }],
    cards: [{ ...sample.cards[0]!, name: "Sapphire card", account: "daily", frozen: true }],
    recurring: [{ ...sample.recurring.find(({ id }) => id === "gym")!, name: "City Gym", aka: undefined, account: "daily" }],
    transactions: [],
  }
  expect(answer(["How much is in my Chase account?"], own).text).toContain("$640.00")
  expect(answer(["Is my Sapphire frozen?"], own).text).toContain("Sapphire card")
  expect(answer(["When is the gym due?"], own).text).toContain("City Gym")
})

describe("what it cannot do, it points to", () => {
  test("moving money opens the dialog, filled in", () => {
    expect(answer(["Move $200 to savings"], sample).link).toMatchObject({
      dialog: { kind: "transfer", to: "savings", amount: 200 },
    })
    expect(answer(["can you transfer 50 dollars from savings to checking please"], sample).link).toMatchObject({
      dialog: { kind: "transfer", from: "savings", to: "checking", amount: 50 },
    })
  })
  test("so does adding a transaction", () => {
    for (const question of ["how do I add a transaction", "add $20 for coffee"]) {
      expect(answer([question], sample).link, question).toMatchObject({ dialog: { kind: "transaction" } })
    }
  })
  test.each([
    ["pay my phone bill", "/bills"],
    ["freeze my card", "/cards"],
    ["set my dining budget to $300", "/budgets"],
    ["increase my grocery budget", "/budgets"],
    ["how do I freeze my debit card", "/cards"],
    ["unfreeze it", "/cards"],
    ["create a goal for a car", "/goals"],
    ["add $50 to my Lisbon goal", "/goals"],
    ["how do I change my password?", "/settings"],
    ["turn on dark mode", "/settings"],
  ])("%s", (question, href) => expect(answer([question], sample).link).toMatchObject({ href }))
})

describe("a question that follows on", () => {
  const ask = (...questions: string[]) => answer(questions, sample).text

  test("keeps what the last one was about", () => {
    expect(ask("How much did I spend on dining in November?", "And in October?")).toContain(spent(OCT, "Dining"))
    expect(ask("How much did I spend on dining in November?", "And in October?", "september")).toContain(
      spent("2026-09", "Dining")
    )
  })
  test("keeps when the last one was about", () => {
    expect(ask("How much did I spend on dining in November?", "what about groceries?")).toContain(
      spent(NOV, "Groceries")
    )
    expect(ask("How much did I spend on dining in November?", "and coffee and groceries?")).toContain(
      cost("2026-11-01", "2026-11-30", (t) => on("Groceries")(t) || at("Lantern Coffee")(t))
    )
    expect(ask("How much did I spend on dining in November?", "and at juniper market")).toContain(
      cost("2026-11-01", "2026-11-30", at("Juniper Market"))
    )
  })
  test("keeps what the last one wanted to know", () => {
    expect(ask("Can I afford a $400 desk?", "what about $9,000?")).toContain("No")
    expect(ask("When will I reach my Lisbon goal?", "And the bike?")).toContain(reached("bike"))
    expect(ask("What was my biggest purchase in November?", "and this year?")).toContain("Seaview Lodge")
    expect(ask("How is Kite doing?", "and Lumio?")).toContain("Lumio")
  })
  test("is about one of two things", () => {
    const both = "dining last month and groceries this month"
    expect(ask("How much did I spend on dining last month?", "and groceries this month?")).not.toContain("dining")
    expect(ask(both, "and in october?")).toContain(cost("2026-10-01", "2026-10-31", on("Dining", "Groceries")))
  })
  test("asks more about the same thing", () => {
    expect(ask("How much did I spend in October?", "why?")).toContain(spent("2026-09"))
    expect(ask("How much did I spend on dining in November?", "how many times?")).toContain("14 times")
    expect(ask("How much did I spend on dining in November?", "where?")).toContain("Little Fig")
    expect(ask("When will I reach my Lisbon goal?", "and if I saved $500 a month?")).toContain("March 2027")
  })
  test("is not thrown by a word of thanks", () => {
    expect(ask("How much did I spend in November?", "thanks!", "and in October?")).toContain(spent(OCT))
  })
  test("does not know what it does not know", () => {
    expect(ask("How much did I spend on dining in November?", "what about pets?")).toContain("“pets”")
    expect(ask("How much did I spend on dining in November?", "what's the weather like?")).toContain("do not know")
    expect(ask("How much did I spend on dining in November?", "and at Starbucks?")).toContain("“Starbucks”")
    expect(ask("How much did I spend on dining in November?", "was the parking in october high?")).toContain("do not know")
    expect(ask("How much did I earn last month?", "and from Uber?")).toContain("“Uber”")
  })
  test("starts afresh when it is about something else", () => {
    expect(ask("What's my net worth?", "what about groceries?")).toContain(spent(DEC, "Groceries"))
    expect(ask("How much did I spend on dining in November?", "What's my net worth?")).toContain(
      formatMoney(netWorthOn(sample))
    )
    expect(ask("How much did I spend on dining in November?", "How much did I spend last month?")).toContain(spent(NOV))
  })
})

describe("it says what the pages do", () => {
  const says = (question: string, state: State) => answer([question], state).text.replaceAll("**", "")
  const account = (id: string, kind: Account["kind"]): Account => ({ id, name: id, kind, opening: 9000 })
  const goal = (name: string, some: Partial<Goal>): Goal => ({ id: name, name, target: 1000, saved: 0, monthly: 100, ...some })
  const monthly = (name: string, day: number, amount: number): Recurring => ({
    id: `${name} ${day}`,
    name,
    merchant: name,
    kind: "income",
    category: "Income",
    account: "Daily",
    day,
    amount,
    autopay: true,
  })
  const moved = (date: string, category: Transaction["category"], amount: number): Transaction => ({
    id: `${date} ${amount}`,
    date,
    description: category,
    category,
    account: "Daily",
    amount,
    status: "posted",
  })
  const accounts = [account("Daily", "checking")]

  test.each(SPENDING.filter((category) => category !== "Subscriptions"))("about what %s usually costs", (category) => {
    const usual = `about ${formatMoney(usualSpending(sample, category))} a month`
    expect(says(`How much do I usually spend on ${category}?`, sample)).toContain(usual)
  })

  test("about what is usual to someone who began in the middle of a month", () => {
    const transactions = [moved("2026-11-30", "Dining", -90), moved("2026-10-30", "Dining", -30)]
    const state = aState({ since: "2026-10-20", accounts, transactions })
    expect(usualSpending(state, "Dining")).toBe(90)
    expect(says("How much do I usually spend on dining?", state)).toContain("about $90.00 a month")
  })

  test("about what the goals ask for, which is nothing once they are full", () => {
    const goals = [goal("Boat", {}), goal("Bike", { saved: 1000, monthly: 300 })]
    const state = aState({ since: "2026-06-01", accounts, goals, transactions: [moved("2026-11-01", "Income", 6000)] })
    const asked = formatMoney(monthlyAsked(goals))
    expect(asked).toBe("$100.00")
    expect(says("Can I afford $50 a month for a class?", state)).toContain(`your goals take ${asked}`)
  })

  test("about a goal that is late, which takes a date to be late for and something set aside", () => {
    const saving: Recurring = { ...monthly("Saving", 2, 500), kind: "transfer", category: "Transfers", to: "Pot" }
    const about = (...goals: Goal[]) =>
      says(
        "How are my goals doing?",
        aState({ accounts: [...accounts, account("Pot", "savings")], recurring: [saving], goals: [...goals, goal("Boat", {})] })
      )
    expect(about(goal("Bike", { monthly: 10, by: "2027-01" }))).toContain("Bike is running late.")
    for (const some of [{ monthly: 0 }, { monthly: 0, by: "2027-01" }]) {
      expect(about(goal("Bike", some))).toContain("Nothing is set aside each month for Bike.")
      expect(about(goal("Bike", some))).not.toMatch(/late|on track/)
    }
    expect(about(goal("Bike", {}), goal("Tent", { saved: 1000, monthly: 0 }))).toContain("All of them are on track.")
  })

  test("about pay, from however many jobs", () => {
    const pay = (...recurring: Recurring[]) => says("What's my salary?", aState({ accounts, recurring }))
    const [job, again, other] = [monthly("Fernhill", 25, 3000), monthly("Fernhill", 10, 3000), monthly("Corner Cafe", 5, 400)]
    expect(pay(job)).toMatch(/^Fernhill pays you \$3,000.00 a month\. /)
    expect(pay(job, again)).toMatch(/^Fernhill pays you \$3,000.00 twice a month, \$6,000.00 in all\. /)
    expect(pay(job, other)).toMatch(/^Fernhill pays you \$3,000.00 a month and Corner Cafe pays you \$400.00 a month, \$3,400.00 in all\. /)
    expect(pay({ ...job, amount: 2000 }, again)).toMatch(/^Fernhill pays you \$2,000.00 and \$3,000.00 a month, \$5,000.00 in all\. /)
    // As it is when someone adds it in the app.
    expect(pay({ ...job, name: "Salary", merchant: undefined })).toMatch(/^Salary brings you \$3,000.00 a month\. /)
  })

  test("about money that went through an account, and some of it back", () => {
    const transactions = [moved("2026-11-20", "Shopping", 40), moved("2026-11-02", "Shopping", -100), moved("2026-11-01", "Income", 900)]
    const state = aState({ since: "2026-10-01", accounts, transactions })
    expect(movedBy(transactions)).toEqual({ in: 900, out: 60 })
    expect(says("How much was in checking in November?", state)).toContain("$900.00 went in and $60.00 came out in November.")
  })

  test("about a bill that was added after its day, or is late since last month", () => {
    const bill = (name: string, day: number, from: string): Recurring => ({ ...monthly(name, day, 40), kind: "bill", category: "Bills", from })
    const state = aState({ accounts, recurring: [bill("Rent", 1, "2026-12-09"), bill("Gym", 15, "2026-11-01")] })
    expect([nextUnpaid(state, "Rent 1"), nextUnpaid(state, "Gym 15")]).toEqual(["2027-01-01", "2026-11-15"])
    expect(says("When is rent due?", state)).toContain("Rent, $40.00, is due on Friday, January 1")
    expect(says("Have I paid the gym?", state)).toBe("No. Gym, $40.00, was due on Sunday, November 15. It is overdue.")
    const paid = { ...moved("2026-12-05", "Bills", -40), settles: "Gym 15:2026-12" }
    expect(says("Have I paid the gym?", { ...state, transactions: [paid] })).toBe(
      "Yes, $40.00 on Saturday, December 5. What was due on Sunday, November 15 is overdue."
    )
  })

  test("about bills", () => {
    const { toPay, paid } = billTotals(sample)
    const toCard = owedOn(sample)
    expect(says("What do I still have to pay this month?", sample)).toContain(
      `${formatMoney(cents(toPay.amount + toCard))} in all, ${formatMoney(toCard)} of it to pay off your card.`
    )
    expect(says("What bills have I paid this month?", sample)).toContain(`2 bills so far this month, ${formatMoney(paid.amount)} in all`)
    const year = cents(yearlyCost(sample, "bill") + yearlyCost(sample, "subscription"))
    expect(says("How much are my bills a year?", sample)).toContain(`with subscriptions to ${formatMoney(year)}`)
  })
})

describe("answers follow the money", () => {
  test("a transaction added a moment ago counts", () => {
    const more: State = {
      ...sample,
      transactions: [
        {
          ...transactions[0]!,
          id: "new",
          description: "Blue Heron Diner",
          category: "Dining",
          amount: -100,
          date: sample.today,
        },
        ...transactions,
      ],
    }
    expect(answer(["How much did I spend on dining this month?"], more).text).toContain(
      formatMoney(spentIn(transactions, DEC, "Dining") + 100)
    )
    expect(answer(["what did i spend at blue heron"], more).text).toContain("$100.00")
  })
  test("a transaction called by a common word is not in every question", () => {
    const more: State = {
      ...sample,
      transactions: [{ ...transactions[0]!, id: "new", description: "a" }, ...transactions],
    }
    expect(answer(["Can I have a look at a year of dining?", "how much was dining in november"], more).text).toContain(
      spent(NOV, "Dining")
    )
  })
  test("a bill paid is paid", () => {
    const gym = occurrences(sample).find((bill) => bill.id === "gym:2026-12")!
    const paid: State = {
      ...sample,
      transactions: [
        {
          ...transactions[0]!,
          id: "new",
          description: "Kestrel Fitness",
          account: "checking",
          amount: -gym.amount,
          settles: gym.id,
        },
        ...transactions,
      ],
    }
    expect(answer(["Is anything overdue?"], paid).text).toContain("Nothing is overdue")
    expect(answer(["Have I paid the gym?"], paid).text).toContain("Yes")
  })
  test("a limit that is passed is passed", () => {
    const tight = { ...sample, limits: { ...sample.limits, Dining: 50 } }
    const over = budgetsFor(tight, DEC).find((budget) => budget.category === "Dining")!
    expect(answer(["Am I over budget?"], tight).text).toContain(formatMoney(cents(over.spent - over.limit!)))
  })
})

describe("an answer leads to the transactions it counts, which come to what it says", () => {
  /** What a link to the transactions page leads to: what the page narrows its list to, and then its table. */
  function listed(href: string) {
    const asked = new URLSearchParams(href.split("?")[1])
    const [category, account, words] = ["category", "account", "q"].map((name) => asked.get(name))
    return narrowed(asked, sample).listed.filter(
      (t) =>
        (!category || t.category === category) &&
        (!account || t.account === account) &&
        (!words || JSON.stringify(t).toLowerCase().includes(words.toLowerCase()))
    )
  }
  const linkOf = (question: string) => {
    const { link } = answer([question], sample)
    return link && "href" in link ? link.href : ""
  }

  test.each([
    ["How much did I spend on dining in November?", "/transactions?category=Dining&month=2026-11"],
    ["how much have i spent on groceries this month", "/transactions?category=Groceries&month=2026-12"],
    ["What did I spend last month?", "/transactions?month=2026-11"],
    ["How much did I spend at Juniper Market in November?", "/transactions?name=Juniper+Market&month=2026-11"],
    ["how much have I paid in rent this year", "/transactions?name=Cedar+Lane+Apartments&from=2026-01-01&to=2026-12-31"],
    ["How much did I put on my card in November?", "/transactions?account=card&month=2026-11"],
    ["What did I spend yesterday?", "/transactions?from=2026-12-08&to=2026-12-08"],
    ["spending last week", "/transactions?from=2026-11-29&to=2026-12-05"],
    ["How much did I spend between June and August?", "/transactions?from=2026-06-01&to=2026-08-31"],
    ["how much was the dentist", "/transactions?name=Brightsmile+Dental&from=2026-01-01&to=2026-12-31"],
    // One of them says "a present".
    ["how much have i spent on presents", "/transactions?q=present"],
    ["Is there anything on dining I bought at Café Mirabel last month", "/transactions?category=Dining&name=Caf%C3%A9+Mirabel&month=2026-11"],
    ["How often do I go to Lantern Coffee?", "/transactions?name=Lantern+Coffee&from=2026-01-01&to=2026-12-31"],
    ["Where does my money go?", "/transactions?month=2026-11"],
    ["What is still pending?", "/transactions?status=pending"],
  ])("%s", (question, href) => {
    expect(linkOf(question)).toBe(href)
    if (href.includes("status")) return
    expect(answer([question], sample).text).toContain(formatMoney(costOf(listed(href))))
  })

  test.each(["Where does my money go?", "Which shops do I spend the most at?", "Where do I eat out the most?", "How much did I spend in October?"])(
    "%s: so does each line under it",
    (question) => {
      const { figure } = answer([question], sample)
      const rows = figure?.kind === "rows" ? figure.rows : []
      expect(rows.length).toBeGreaterThan(3)
      for (const { href, values } of rows) expect(values.at(-1)).toBe(formatMoney(costOf(listed(href!))))
    }
  )

  test("what came in is what its page says came in", () => {
    const href = linkOf("how much came in last month")
    expect(href).toBe("/transactions?month=2026-11")
    expect(earnedIn(listed(href), NOV)).toBe(earnedIn(transactions, NOV))
  })

  test("what an address has no room for, it does not say wrong", () => {
    // Two categories, all but one, and an account money is moved through.
    expect(linkOf("What have I spent on food this year?")).toBe("/transactions?from=2026-01-01&to=2026-12-31")
    expect(linkOf("how much did I spend last month not counting rent")).toBe("/transactions?month=2026-11")
    expect(linkOf("How much did I spend from checking in November?")).toBe("/accounts/checking")
  })

  test("a bill leads to its day, and a month of bills or budgets to that month", () => {
    expect(linkOf("When is my phone bill due")).toBe("/bills?month=2026-12&day=28")
    expect(linkOf("bills in january")).toBe("/bills?month=2027-01")
    expect(linkOf("did I stick to my budget in november")).toBe("/budgets?month=2026-11")
    expect(linkOf("Am I over budget?")).toBe("/budgets")
  })
})

describe("every answer", () => {
  const PAGES = [
    "/",
    "/transactions",
    "/accounts",
    "/cards",
    "/budgets",
    "/bills",
    "/goals",
    "/investments",
    "/reports",
    "/settings",
  ]
  const all = [
    ...Object.values(QUESTIONS)
      .flat()
      .map(([question]) => question),
    ...starters(sample),
  ]

  // Hide amounts blurs what is bold in an answer, so a figure that is not would still show.
  test.each(all)("%s: puts its figures in bold", (question) => {
    expect(answer([question], sample).text.replace(/\*\*.*?\*\*/g, "")).not.toMatch(/[$€£]\s?\d|\d%/)
  })

  test("links to a page there is", () => {
    for (const question of all) {
      const { link } = answer([question], sample)
      if (!link || "dialog" in link) continue
      expect(PAGES, question).toContain(`/${link.href.split(/[/?]/)[1]}`)
    }
  })

  test("offers questions it can answer", () => {
    const offered = new Set([...starters(sample), ...all.flatMap((question) => answer([question], sample).next)])
    expect(offered.size).toBeGreaterThan(10)
    for (const question of offered)
      expect(answer([question], sample).text, question).not.toMatch(/do not know|do not have|could not find/)
  })
})
