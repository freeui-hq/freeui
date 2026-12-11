import { describe, expect, test } from "vitest"

import { basinFor, fold, layStreams, type Basin, type Flow, type Stream } from "@/lib/finance/streams"

const basin: Basin = { width: 1000, height: 400, clear: 0, meet: 300, sources: { room: 40, gap: 10 }, uses: { room: 20, gap: 8 } }

const flows = (...amounts: number[]): Flow[] => amounts.map((amount, i) => ({ id: `${amount}-${i}`, label: `Flow ${i}`, amount }))

/** The numbers in a path, in order. */
const numbers = (path: string) => path.match(/-?\d+(\.\d+)?/g)!.map(Number)
/** Where a stream's top is at its left and at its right. */
const ends = (stream: Stream) => {
  const [x1, y1, , , , , x2, y2] = numbers(stream.surfaces[0]!)
  return { x1: x1!, y1: y1!, x2: x2!, y2: y2! }
}
const all = ({ sources, uses }: { sources: Stream[]; uses: Stream[] }) => [...sources, ...uses]

describe("streams", () => {
  const laid = layStreams(flows(900, 100), flows(600, 250, 100, 45, 5), basin)

  test("are as thick as their amounts, on both sides alike", () => {
    const scales = all(laid).map((stream) => stream.thickness / stream.amount)
    for (const scale of scales) expect(scale).toBeCloseTo(scales[0]!, 2)
    expect(scales[0]).toBeGreaterThan(0)
  })

  test("run together without a gap, each side as tall as the other", () => {
    const left = laid.sources.map((stream) => ({ top: ends(stream).y2, thickness: stream.thickness }))
    const right = laid.uses.map((stream) => ({ top: ends(stream).y1, thickness: stream.thickness }))
    for (const side of [left, right]) {
      side.forEach((stream, i) => i && expect(stream.top).toBeCloseTo(side[i - 1]!.top + side[i - 1]!.thickness, 1))
    }
    expect(left[0]!.top).toBeCloseTo(right[0]!.top, 1)
    const bottom = (side: typeof left) => side.at(-1)!.top + side.at(-1)!.thickness
    expect(bottom(left)).toBeCloseTo(bottom(right), 1)
  })

  test("reach from the left to where they meet, and from there to the right", () => {
    for (const source of laid.sources) expect(ends(source)).toMatchObject({ x1: 0, x2: 300 })
    for (const use of laid.uses) expect(ends(use)).toMatchObject({ x1: 300, x2: 1000 })
  })

  test("leave room for every label, and stay inside", () => {
    for (const [side, { room, gap }] of [
      [laid.sources, basin.sources],
      [laid.uses, basin.uses],
    ] as const) {
      side.forEach((stream, i) => {
        expect(stream.y - stream.thickness / 2).toBeGreaterThanOrEqual(-0.1)
        expect(stream.y + stream.thickness / 2).toBeLessThanOrEqual(basin.height + 0.1)
        if (i) expect(stream.y - side[i - 1]!.y).toBeGreaterThanOrEqual(room + gap - 0.1)
      })
    }
  })

  test("have their label at the middle of their outer end", () => {
    for (const source of laid.sources) expect(source.y).toBeCloseTo(ends(source).y1 + source.thickness / 2, 1)
    for (const use of laid.uses) expect(use.y).toBeCloseTo(ends(use).y2 + use.thickness / 2, 1)
  })

  test("fill the height there is, with as many as fit and with few", () => {
    for (const uses of [flows(1000), flows(500, 500), flows(...Array<number>(10).fill(100)), flows(600, 250, 100, 45, 5)]) {
      const { uses: streams } = layStreams(flows(1000), uses, basin)
      const { room, gap } = basin.uses
      const used = streams.reduce((total, stream) => total + Math.max(room, stream.thickness), gap * (streams.length - 1))
      expect(used).toBeCloseTo(basin.height, 0)
    }
  })

  test("carry every line on one side into the other", () => {
    const y = (path: string, end: "left" | "right") => numbers(path).at(end === "left" ? 1 : -1)!
    const left = laid.sources.flatMap((stream) => [...stream.surfaces, ...stream.contours]).map((path) => y(path, "right"))
    for (const use of laid.uses) {
      for (const path of [...use.surfaces, ...use.contours]) {
        const at = y(path, "left")
        expect(Math.min(...left.map((each) => Math.abs(each - at)))).toBeLessThanOrEqual(1.1)
      }
    }
  })

  test("without both sides there are none", () => {
    expect(layStreams([], [], basin)).toEqual({ sources: [], uses: [] })
  })
})

describe("a few streams", () => {
  const few = (...amounts: number[]) => {
    const water = basinFor(amounts.length, basin)
    const { sources, uses } = layStreams(flows(amounts.reduce((sum, amount) => sum + amount, 0)), flows(...amounts), water)
    return { water, sources, uses }
  }

  test("are no wall of water, however much of it one of them is", () => {
    expect(few(46.2).uses.map(({ thickness }) => thickness)).toEqual([96])
    expect(few(46.2, 4.5).uses[0]!.thickness).toBeLessThan(110)
    expect(few(1853.8, 46.2, 8).sources[0]!.thickness).toBeLessThan(200)
  })
  test("lie in the middle, with as much clear water around them as between them", () => {
    for (const { water, uses } of [few(46.2), few(50, 50), few(400, 300, 200)]) {
      const edges = uses.flatMap(({ y, thickness }) => [y - thickness / 2, y + thickness / 2])
      const [above, ...between] = [0, ...edges, water.height].flatMap((edge, i, all) => (i % 2 ? [edge - all[i - 1]!] : []))
      const below = between.pop()
      expect(below).toBeCloseTo(above!, 1)
      for (const space of between) expect(space).toBeCloseTo(above! + water.uses.gap, 1)
    }
  })
  test("fill it once there are enough of them", () => {
    expect(basinFor(3, basin).height).toBeLessThan(basin.height)
    expect(basinFor(7, basin)).toEqual(basin)
  })
})

describe("folding", () => {
  test("adds up the flows past the most there is room for", () => {
    const folded = fold(flows(50, 30, 20.1, 10.2), 3, "The rest")
    expect(folded.map((flow) => flow.amount)).toEqual([50, 30, 30.3])
    expect(folded.at(-1)!.label).toBe("The rest")
  })
  test("leaves as many as fit alone", () => {
    const three = flows(50, 30, 20)
    expect(fold(three, 3, "The rest")).toEqual(three)
  })
})
