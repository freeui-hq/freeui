import { describe, expect, test } from "vitest"

import { plainNumbers } from "@/lib/assistant/words"
import { parseAmount, readAmounts, writeAmount } from "@/lib/format"

const LOCALES = ["en-US", "en-IN", "de-DE", "de-CH", "de-AT", "fr-FR", "es-ES", "pl-PL", "pt-BR", "sv-SE", "ja-JP", "hi-IN", "ar-EG", "fa-IR"]

describe.each(LOCALES)("in %s", (locale) => {
  test.each([
    ["12", 12],
    ["12.50", 12.5],
    ["12,50", 12.5],
    ["12,5", 12.5],
    ["12.", 12],
    [".5", 0.5],
    ["1250", 1250],
    ["1,250.00", 1250],
    ["1.250,00", 1250],
    ["$1,250.00", 1250],
    ["1.250,00 €", 1250],
    ["kr. 1.250,00", 1250],
    ["1 250,00", 1250],
    ["1\u202f250,00\u00a0€", 1250],
    ["CHF 1'250.–", 1250],
    ["1’250.50", 1250.5],
    ["1,234,567.89", 1234567.89],
    ["1.234.567,89", 1234567.89],
    ["1,25,000.00", 125000],
    ["-45,10", 45.1],
    ["１２．５０", 12.5],
  ])("“%s” is %d", (text, amount) => expect(parseAmount(text, locale)).toBe(amount))

  test.each(["", " ", "abc", "$", "1.2.3", "1,2,3", "12 50", "1e5", "5k", "12.345.6", "2 at 3.50", "1,250,00", "12.5555"])(
    "“%s” is not an amount",
    (text) => expect(readAmounts(text, { locale })).toEqual([])
  )

  test.each([0, 0.5, 5, 12.5, 131.09, 999.99, 1250, 12345.6, 1234567.89])("%d, as it writes it, reads back", (amount) => {
    const cents = { locale, minimumFractionDigits: 2, maximumFractionDigits: 2 }
    expect(parseAmount(writeAmount(amount, cents), locale)).toBe(amount)
    expect(parseAmount(writeAmount(amount, { ...cents, trailingZeroDisplay: "stripIfInteger" }), locale)).toBe(amount)
  })
})

describe("an amount that could mean two things", () => {
  test.each([
    // Where cents come after a point, a comma is between thousands, and a point could be either.
    ["en-US", "1,250", [1250]],
    ["en-US", "1.250", [1250, 1.25]],
    ["en-US", "12.999", [12999, 13]],
    ["de-DE", "1.250", [1250]],
    ["de-DE", "1,250", [1250, 1.25]],
    ["fr-FR", "1,250", [1250, 1.25]],
    ["de-CH", "1.250", [1250, 1.25]],
    // Nothing is between the thousands of nothing.
    ["en-US", "0.250", [0.25]],
  ])("in %s, %s", (locale, text, amounts) => {
    expect(readAmounts(text, { locale })).toEqual(amounts)
    if (amounts.length > 1) expect(parseAmount(text, locale)).toBeNull()
  })

  test("means one once it is known what comes before the cents", () => {
    expect(readAmounts("1.250", { mark: "." })).toEqual([1.25])
    expect(readAmounts("1.250", { mark: "," })).toEqual([1250])
    expect(readAmounts("45.1000", { mark: "." })).toEqual([45.1])
  })
})

describe("a number in a question is read as it is written there", () => {
  test.each([
    ["en-US", "$1,250.50 on 12/9/2026", "$1250.50 on 12/9/2026"],
    ["en-US", "1,250,000 in 2026", "1250000 in 2026"],
    ["de-DE", "12.500 € am 9.12.2026", "12500 € am 9.12.2026"],
    ["de-DE", "1.250,50 €", "1250.50 €"],
    ["fr-FR", "1 200,50 € en 2025", "1200.50 € en 2025"],
    ["fr-FR", "en 2025 300 €", "en 2025 300 €"],
    ["de-CH", "1'250.50", "1250.50"],
    ["en-IN", "1,25,000.50", "125000.50"],
  ])("%s: %s", (locale, text, plain) => expect(plainNumbers(text, locale)).toBe(plain))
})
