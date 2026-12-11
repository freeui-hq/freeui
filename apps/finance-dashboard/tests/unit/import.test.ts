import { describe, expect, test } from "vitest"

import { isSamePlace, likelyCategory, parseCsv, readBankAmounts, readDate, readTransactions } from "@/lib/finance/import"
import type { Transaction } from "@/lib/finance/types"

import { aState } from "./a-state"

const was = (
  date: string,
  description: string,
  category: Transaction["category"],
  amount: number,
  some: Partial<Transaction> = {}
): Transaction => ({ id: `${date} ${description}`, date, description, category, account: "card", amount, status: "posted", ...some })

/** Someone who has been to a few places, and is paid by one. */
const someone = aState({
  accounts: [
    { id: "checking", name: "Checking", kind: "checking", opening: 0 },
    { id: "savings", name: "Savings", kind: "savings", opening: 0 },
    { id: "card", name: "Card", kind: "credit", opening: 0 },
  ],
  transactions: [
    was("2026-12-08", "Lantern Coffee", "Dining", -5.75),
    was("2026-12-02", "Transfer from checking", "Transfers", 1200, { account: "savings", otherSide: "out" }),
    was("2026-12-02", "Transfer to savings", "Transfers", -1200, { id: "out", account: "checking" }),
    was("2026-12-01", "Salary", "Income", 2650, { account: "checking", merchant: "Fernhill" }),
    was("2026-12-01", "Rent", "Housing", -2150, { account: "checking", merchant: "Cedar Lane Apartments", settles: "rent:2026-12" }),
    was("2026-11-27", "Harbor Home", "Shopping", -264.5),
    was("2026-11-25", "Juniper Market", "Groceries", -131.09),
    was("2026-11-20", "Harbor Pharmacy", "Health", -14.8),
    was("2026-11-14", "Linden & Co", "Shopping", -60),
    was("2026-11-13", "Little Fig", "Dining", -41.2),
  ],
})

const read = (text: string, isTurned = false) => readTransactions(text, someone, { isTurned })

describe("CSV", () => {
  test("quoted cells hold commas, quotes and line breaks", () => {
    expect(parseCsv('a,b\r\n"1,2","say ""hi""\nthere"\n').map((line) => line.cells)).toEqual([
      ["a", "b"],
      ["1,2", 'say "hi"\nthere'],
    ])
  })
  test("blank lines and a byte order mark are skipped", () => {
    expect(parseCsv("\uFEFFa,b\n\n,\n1,2").map((line) => line.cells)).toEqual([
      ["a", "b"],
      ["1", "2"],
    ])
  })
  test("a line knows which it is, and what it says", () => {
    expect(parseCsv('a,b\n\n"1\n2",3\n4,5').map(({ number, text }) => [number, text])).toEqual([
      [1, "a,b"],
      [3, '"1\n2",3'],
      [5, "4,5"],
    ])
  })
})

describe("amounts and dates", () => {
  test.each([
    ["$1,234.50", [1234.5]],
    ["-12", [-12]],
    ["(12.00)", [-12]],
    ["12.00-", [-12]],
    ["−5.75", [-5.75]],
    ["$-5.75", [-5.75]],
    ["12.00 DR", [-12]],
    ["1.250,-", [1250]],
    ["-45,10", [-45.1]],
    [".5", [0.5]],
    ["", []],
    ["abc", []],
    ["1.2.3", []],
    ["-1.250", [-1250, -1.25]],
  ])("%s is %s", (text, amounts) => expect(readBankAmounts(text)).toEqual(amounts))

  test.each([
    ["2026-12-09", false, "2026-12-09"],
    ["2026/12/9", false, "2026-12-09"],
    ["20261209", false, "2026-12-09"],
    ["2026-12-09 10:11:12", false, "2026-12-09"],
    ["12/9/2026", false, "2026-12-09"],
    ["9/12/2026", true, "2026-12-09"],
    ["12/9/26", false, "2026-12-09"],
    ["09.12.26", true, "2026-12-09"],
    ["2026-02-30", false, null],
    ["13/1/2026", false, null],
    ["12/9/6", false, null],
    ["soon", false, null],
    ["09 Dec 2026", false, "2026-12-09"],
    ["9 december 26", false, "2026-12-09"],
    ["09-Dec-2026", false, "2026-12-09"],
    ["Dec 9, 2026", true, "2026-12-09"],
    ["December 9 2026", false, "2026-12-09"],
    ["9 Dez 2026", false, null],
    ["31 Feb 2026", false, null],
  ])("%s is %s", (text, dayFirst, date) => expect(readDate(text, dayFirst)).toBe(date))
})

describe("a bank's export", () => {
  test("one amount column, with categories learned from before", () => {
    const { rows, problems } = read("Date,Description,Amount\n2026-12-05,Lantern Coffee,-4.20\n12/6/2026,Somewhere new,-30.00\n2026-12-07,Fernhill,100")
    expect(problems).toEqual([])
    expect(rows.map(({ date, category, amount }) => [date, category, amount])).toEqual([
      ["2026-12-05", "Dining", -4.2],
      ["2026-12-06", "Shopping", -30],
      ["2026-12-07", "Income", 100],
    ])
  })
  test("separate columns for money out and in", () => {
    const { rows } = read("Posting Date,Payee,Debit,Credit\n2026-12-05,Juniper Market,54.10,\n2026-12-06,Refund,,20.00\n2026-12-06,Zeroes,0.00,7.50")
    expect(rows.map((row) => row.amount)).toEqual([-54.1, 20, 7.5])
  })
  test("a day over 12 in front makes the whole file day first", () => {
    const { rows } = read("Date,Description,Amount\n05/12/26,A,-1\n25/11/26,B,-1")
    expect(rows.map((row) => row.date)).toEqual(["2026-12-05", "2026-11-25"])
    // So do points between the numbers.
    expect(read("Date;Description;Amount\n08.12.26;A;-1").rows[0]!.date).toBe("2026-12-08")
  })
  test("ones already here are marked", () => {
    const [first] = someone.transactions
    const { rows } = read(`Date,Description,Amount\n${first!.date},${first!.description},${first!.amount}`)
    expect(rows[0]!.duplicate).toBe(true)
    // Another of the same day, at the same place, is another.
    expect(read(`Date,Description,Amount\n${first!.date},${first!.description},${first!.amount - 1}`).rows[0]!.duplicate).toBe(false)
  })
  test("lines that cannot be read say which, what and why", () => {
    const { rows, problems } = read("Date,Description,Amount\nsoon,A,-1\n2026-12-05,,-1\n2026-12-05,C,x\n\n2027-01-01,D,-1\n2016-12-08,E,-1\n2026-12-05,F,-1\n2026-12-05,G,0\n2026-12-05,H,-45,10")
    expect(rows.map((row) => row.description)).toEqual(["F"])
    expect(problems).toEqual([
      { line: 2, text: "soon,A,-1", reason: "The date could not be read." },
      { line: 3, text: "2026-12-05,,-1", reason: "There is no description." },
      { line: 4, text: "2026-12-05,C,x", reason: "The amount could not be read." },
      { line: 6, text: "2027-01-01,D,-1", reason: "The date is after today, Dec 9, 2026." },
      { line: 7, text: "2016-12-08,E,-1", reason: "The date is more than ten years ago." },
      { line: 9, text: "2026-12-05,G,0", reason: "The amount is zero." },
      // It is not read as $45 and something.
      { line: 10, text: "2026-12-05,H,-45,10", reason: "It has more values than there are columns." },
    ])
  })
  test("a file with no header says what is missing", () => {
    expect(read("2026-12-05,Lantern Coffee,-4.20").error).toContain("a date or a description or an amount")
    expect(read("Date;Libellé;Amount\n05/12/2026;Lantern Coffee;-4,20").error).toContain("there is no column for a description.")
    expect(read("").error).toBe("The file is empty.")
  })
  test("the table's own export comes back as it was", () => {
    const { rows } = read("Date,Description,Merchant,Category,Account,Amount,Currency,Status,Note\n2026-11-25,Juniper Market,,Groceries,Halcyon card,-131.09,USD,Posted,\"Thanksgiving groceries. Split with Hana, she owes $65.\"")
    expect(rows[0]).toMatchObject({ category: "Groceries", amount: -131.09, note: "Thanksgiving groceries. Split with Hana, she owes $65.", duplicate: true })
  })
  test("semicolons between the cells, commas before the cents, and words before the columns", () => {
    const { rows, problems } = read('My bank, December;;\n\nDate;Description;Amount\n08.12.26;Käserei, Bern;-1.045,10\n07.12.26;"Blumen; Rosen";-12,5\n15.11.26;Miete;-1.250')
    expect(problems).toEqual([])
    expect(rows.map(({ date, description, amount }) => [date, description, amount])).toEqual([
      ["2026-12-08", "Käserei, Bern", -1045.1],
      ["2026-12-07", "Blumen; Rosen", -12.5],
      ["2026-11-15", "Miete", -1250],
    ])
  })
  test("an amount that could be two, in a file that does not say which, is neither", () => {
    const { rows, problems } = read("Date,Description,Amount\n2026-12-05,A,-1.250\n2026-12-05,B,-30")
    expect(rows.map((row) => row.description)).toEqual(["B"])
    expect(problems[0]!.reason).toBe("The amount could mean two things.")
    // Where another shows what comes before the cents, it is clear.
    expect(read("Date,Description,Amount\n2026-12-05,A,-1.250\n2026-12-05,B,-30.50").rows[0]).toMatchObject({ amount: -1.25 })
  })
})

describe("what a bank calls things", () => {
  const one = (description: string, amount: number, isTurned = false) =>
    read(`Date,Description,Amount\n2026-12-05,"${description}",${amount}`, isTurned).rows[0]!
  const row = (description: string) => one(description, -5)

  test("has a shop in it that people spend at", () => {
    expect(one("POS DEBIT VISA CHECK CARD PURCHASE 12/05 JUNIPER MARKET #123", -41.2)).toMatchObject({
      category: "Groceries",
      merchant: "Juniper Market",
    })
    // The longest name, whole: "Harbor Home" is not "Harbor Pharmacy", and "Figs" is not Little Fig.
    expect(one("HARBOR HOME", -20)).toMatchObject({ merchant: "Harbor Home", category: "Shopping" })
    expect(one("Littlefigs", -20)).not.toHaveProperty("merchant")
  })
  test("is remembered, with the shop it was", () => {
    const [first] = someone.transactions
    const before = { ...first!, description: "SQ *9942", merchant: "Juniper Market", category: "Groceries" as const }
    const state = { ...someone, transactions: [before, ...someone.transactions] }
    const { rows } = readTransactions("Date,Description,Amount\n2026-12-05,SQ *9942,-8.50", state)
    expect(rows[0]).toMatchObject({ category: "Groceries", merchant: "Juniper Market" })
  })
  test("is remembered by its name, whatever number came with it", () => {
    const before = { ...someone.transactions[0]!, description: "CARD 11/03 OLD MILL 0042", merchant: "Old Mill", category: "Health" as const }
    const state = { ...someone, transactions: [before] }
    const [row] = readTransactions("Date,Description,Amount\n2026-12-05,CARD 12/05 OLD MILL 0077,-8.50", state).rows
    expect(row).toMatchObject({ category: "Health", merchant: "Old Mill" })
  })
  test.each([
    ["ORBIT MOBILE 4402 AUTOPAY", -45, "Bills"],
    ["SQ *BLUE DOOR COFFEE", -4.5, "Dining"],
    ["Green Lane Grocers Ltd", -31, "Groceries"],
    ["CITY DENTAL", -80, "Health"],
    ["TFR Transfer to 2210", -200, "Transfers"],
    ["PAYMENT THANK YOU-MOBILE", 320, "Transfers"],
    ["ACME INC PAYROLL 1120", 1900, "Income"],
    ["INTEREST PAID", 2.1, "Income"],
    // Whole words: neither a market nor a bar.
    ["MARKETPLACE 99", -12, "Shopping"],
    ["BARBER", -12, "Shopping"],
    ["A cheque from Gran", 50, "Income"],
    // Money back from somewhere that people spend at.
    ["CITY DENTAL REFUND", 20, "Health"],
  ])("is guessed by its words, for someone who has only begun: %s", (description, amount, category) => {
    const [row] = readTransactions(`Date,Description,Amount\n2026-12-05,${description},${amount}`, aState()).rows
    expect(row?.category).toBe(category)
  })
  test("is one place under two numbers, and not under two names", () => {
    const [one, two, three, four] = [row("OLD MILL 0042"), row("Old Mill 77 12/05"), row("OLD MILL CAFE"), row("0042")]
    expect([isSamePlace(one, two), isSamePlace(one, three), isSamePlace(one, four)]).toEqual([true, false, false])
  })
  test("money back from one is a refund, not income", () => {
    expect(one("Refund from Linden & Co", 28)).toMatchObject({ category: "Shopping", merchant: "Linden & Co", amount: 28 })
    expect(one("Juniper Market", 12)).toMatchObject({ category: "Groceries" })
    expect(one("Juniper Market", 12)).not.toHaveProperty("merchant")
    expect(one("A cheque from Gran", 50)).toMatchObject({ category: "Income" })
    expect(one("SALARY", 50)).not.toHaveProperty("merchant")
  })
  test("what goes out is never income", () => {
    expect(one("Salary", -50).category).toBe("Shopping")
    expect(read("Date,Description,Category,Amount\n2026-12-05,A,Income,-5").rows[0]!.category).toBe("Shopping")
  })
  test("amounts can be turned round, and what they are goes by that", () => {
    expect(one("Somewhere new", 30)).toMatchObject({ amount: 30, category: "Income" })
    expect(one("Somewhere new", 30, true)).toMatchObject({ amount: -30, category: "Shopping" })
    const [first] = someone.transactions
    const file = `Date,Description,Amount\n${first!.date},${first!.description},${-first!.amount}`
    expect([read(file), read(file, true)].map(({ rows }) => rows[0]!.duplicate)).toEqual([false, true])
  })
  test("a thousand lines are read in no time", () => {
    const lines = Array.from({ length: 1000 }, (_, i) => `2026-12-05,CARD PURCHASE ${i} JUNIPER MARKET ${i},-${i + 1}.50`)
    const start = performance.now()
    expect(read(["Date,Description,Amount", ...lines].join("\n")).rows).toHaveLength(1000)
    expect(performance.now() - start).toBeLessThan(1000)
  })
})

describe("what something is, by its description,", () => {
  const says = likelyCategory(someone.transactions)

  test("is what the last one like it was, whatever its words say", () => {
    expect(says("Juniper Market")).toBe("Groceries")
    expect(says("Harbor Pharmacy")).toBe("Health")
    const last = { ...someone.transactions[0]!, description: "Harbor Pharmacy", category: "Shopping" as const }
    expect(likelyCategory([last, ...someone.transactions])("harbor pharmacy")).toBe("Shopping")
  })
  test("is a guess from its words, when there was none", () => expect(likelyCategory([])("The corner cafe")).toBe("Dining"))
  test("is not known when neither says", () => expect([says("Somewhere new"), says("")]).toEqual([undefined, undefined]))
})

describe("banks' own ways", () => {
  const first = (file: string) => read(file).rows.map(({ date, description, amount }) => [date, description, amount])[0]

  test.each([
    ["a currency with the amount", "Booking Date,Value Date,Partner Name,Type,Amount (EUR)\n2026-12-06,2026-12-06,Blue Door,Presentment,-5.25"],
    ["when it began and ended", "Type,Product,Started Date,Completed Date,Description,Amount,Fee\nCARD_PAYMENT,Current,2026-12-06 10:11:12,2026-12-07 08:00:00,Blue Door,-5.25,0.00"],
    ["a column each way, and more words", "Transaction Date,Transaction Type,Sort Code,Transaction Description,Debit Amount,Credit Amount\n06 Dec 2026,DEB,30-00-00,Blue Door,5.25,"],
    ["a slash in a name", "Date,Name / Description,Debit/credit,Amount (EUR)\n20261206,Blue Door,Debit,5.25"],
  ])("%s", (_, file) => expect(first(file)).toEqual(["2026-12-06", "Blue Door", -5.25]))

  test("a word for which way, where no amount has a sign", () => {
    const file = (amount: string) => `Date,Description,Amount,Transaction Type\n12/06/2026,Blue Door,${amount},debit\n12/01/2026,Payroll,2650.00,credit`
    expect(read(file("5.25")).rows.map(({ amount }) => amount)).toEqual([-5.25, 2650])
    expect(read(file("-5.25")).rows.map(({ amount }) => amount)).toEqual([-5.25, 2650])
    // Money back, in a file that has signs, is what it says.
    expect(read(`${file("5.25")}\n12/02/2026,Blue Door,-1.00,debit`).rows[0]!.amount).toBe(5.25)
  })
})

describe("for an account", () => {
  const into = (account: string, line: string, state = someone) =>
    readTransactions(`Date,Description,Amount\n${line}`, state, { account }).rows[0]!

  test("what comes to a card is never income: it pays the card, or comes back from a shop", () => {
    const cheque = "2026-12-05,A cheque from Gran,50"
    expect(into("checking", cheque).category).toBe("Income")
    expect(into("card", cheque).category).toBe("Shopping")
    expect(into("card", "2026-12-05,MOBILE PAYMENT - THANK YOU,842.10").category).toBe("Transfers")
    expect(into("card", "2026-12-05,AUTOPAY 4821,842.10").category).toBe("Transfers")
  })
  test("what paid itself or was moved here is here, whatever the bank calls it", () => {
    // The rent went out on December 1, and a transfer to savings on the 2nd.
    expect(into("checking", "2026-12-03,CEDAR LN LLC 8829,-2150").duplicate).toBe(true)
    expect(into("savings", "2026-12-02,ONLINE TFR FROM 2210,1200").duplicate).toBe(true)
    expect(into("checking", "2026-12-09,CEDAR LN LLC 8829,-2150").duplicate).toBe(false)
    expect(into("card", "2026-12-03,CEDAR LN LLC 8829,-2150").duplicate).toBe(false)
    // Two of something that was bought can be two.
    const [coffee] = someone.transactions
    expect(into(coffee!.account, `${coffee!.date},SOMEWHERE ELSE,${coffee!.amount}`).duplicate).toBe(false)
  })
})
