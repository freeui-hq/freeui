import { describe, expect, test } from "vitest"

import { leastRange, plot } from "@/lib/finance/waterline"

/** How far down each value is drawn, in a box 100px high. */
const drawn = (...values: number[]) => plot(values, 10, 0, 100).map(({ y }) => y)

describe("a line", () => {
  test("goes from the top to the bottom", () => {
    expect(drawn(900, 600, 1000)).toEqual([25, 100, 0])
    expect(drawn(-20, 300, -100)).toEqual([80, 0, 100])
  })
  test("makes little of a small change, and nothing of none", () => {
    // $46.20 is 1.9% of $2,400, and a tenth of that is all of the height.
    const [before, after] = drawn(2400, 2353.8)
    expect(after! - before!).toBeCloseTo(19.2, 1)
    expect(after! + before!).toBeCloseTo(100, 1)
    expect(drawn(2400, 2400)).toEqual([50, 50])
    expect(drawn(0, 0)).toEqual([50, 50])
  })
  test("makes more of what is invested, which seldom moves by much", () => {
    expect([leastRange([900, 1000]), leastRange([900, 1000], "brokerage"), leastRange([])]).toEqual([100, 20, 0])
  })
})
