"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

type Granularity = "word" | "sentence"

export interface TextDiffProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The text as it was. A blank line begins a paragraph. */
  before: string
  /** The text as it would become. */
  after: string
  /** Both in one text, or side by side: one under the other where the box is narrow. */
  mode?: "inline" | "split"
  /** What a change is made of: words, or whole sentences. */
  granularity?: Granularity
  /**
   * Adds Accept and Reject to each change. Called with the text as it stands, in which what is
   * undecided is as it was before, and with how many changes are left.
   */
  onResolve?: (text: string, left: number) => void
}

type Choice = "accepted" | "rejected"

type Same = { same: true; id: string; before: string; after: string }
type Change = {
  same: false
  id: string
  removed: string
  added: string
  /** It was not there a moment ago, so it fades in. */
  fresh?: boolean
  choice?: Choice
  /** It was decided, and has closed up. */
  closed?: boolean
}
type Part = Same | Change

const EASE = [0.22, 1, 0.36, 1] as const
/** Milliseconds a change takes to close up once it is decided. */
const CLOSE = 300

/* ─── Comparing ─────────────────────────────────────────────────────────────── */

/** A word or a mark: what it is compared by, and where it is in the text. */
type Token = { key: string; start: number; end: number }

/** Tokens that stay the same, or that change. */
type Run = { same: boolean; a: Token[]; b: Token[] }

// Chinese, Japanese and Thai leave no space between words, so they go a character at a time.
const CHARACTER = String.raw`[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}ー]\p{M}*`
const LETTER = String.raw`(?!${CHARACTER})[\p{L}\p{N}]\p{M}*`
// A line break, a character, a word with what holds it together (don't, 3.2, co-owner, $1,200), an
// emoji, or a mark. Intl.Segmenter would do it too, but Node and the browsers disagree.
const TOKEN = new RegExp(
  String.raw`[^\S\n]*\n\s*|${CHARACTER}|[\p{Sc}#@]?(?:${LETTER})+(?:[’'.,:/@&_-](?:${LETTER})+)*%?|\p{Extended_Pictographic}[\p{M}\p{Emoji_Modifier}\p{Extended_Pictographic}\u200d]*|(\S)\1*`,
  "gu"
)
const IS_CHARACTER = new RegExp(`^${CHARACTER}$`, "u")
const IS_WORD = /[\p{L}\p{N}]/u

/** How many spaces there are does not count as a change, and neither do curly quotes. */
function tokenize(text: string): Token[] {
  return Array.from(text.matchAll(TOKEN), ({ 0: token, index }) => ({
    key: token.includes("\n")
      ? token.replace(/[^\n]/g, "").slice(0, 2)
      : token.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'),
    start: index,
    end: index + token.length,
  }))
}

/** Myers' algorithm: the pairs of places where two lists stay the same, in order, and then their ends. */
function match(a: string[], b: string[]): [number, number][] {
  // Past this many edits there is too little left in common to be worth pointing out.
  const limit = Math.min(a.length + b.length, 1000)
  // How far into a each diagonal has come, and what that was before each edit.
  const reach = new Int32Array(2 * limit + 3)
  const history: Int32Array[] = []
  for (let edits = 0; edits <= limit; edits++) {
    history.push(reach.slice(limit - edits, limit + edits + 3))
    for (let diagonal = -edits; diagonal <= edits; diagonal += 2) {
      const at = limit + 1 + diagonal
      const above = reach[at - 1]!
      const below = reach[at + 1]!
      let x = diagonal === -edits || (diagonal !== edits && above < below) ? below : above + 1
      while (x < a.length && x - diagonal < b.length && a[x] === b[x - diagonal]) x++
      reach[at] = x
      if (x >= a.length && x - diagonal >= b.length) return retrace(history, a.length, b.length)
    }
  }
  return [[a.length, b.length]]
}

/** Back over the edits, along the way that got to the end first. */
function retrace(history: Int32Array[], x: number, y: number) {
  const pairs: [number, number][] = [[x, y]]
  for (let edits = history.length - 1; edits >= 0; edits--) {
    const diagonal = x - y
    const at = edits + 1 + diagonal
    const above = history[edits]![at - 1]!
    const below = history[edits]![at + 1]!
    const down = diagonal === -edits || (diagonal !== edits && above < below)
    const from = down ? below : above
    const start = edits === 0 ? 0 : down ? from : from + 1
    while (x > start) pairs.push([--x, --y])
    x = from
    y = from - (down ? diagonal + 1 : diagonal - 1)
  }
  return pairs.reverse()
}

const isBreak = (tokens: Token[]) => tokens[0]!.key.startsWith("\n")

/** The sentences of a text, and the breaks between its lines. */
function sentencesOf(text: string) {
  const tokens = tokenize(text)
  const sentences: Token[][] = []
  let from = 0
  function close(to: number) {
    if (to > from) sentences.push(tokens.slice(from, to))
    from = to
  }
  for (let i = 0; i < tokens.length; i++) {
    const { key } = tokens[i]!
    if (key.startsWith("\n")) {
      close(i)
      close(i + 1)
    } else if (/^[.!?…。！？]/.test(key)) {
      // Quotes and brackets that close right behind it belong to the sentence.
      while (tokens[i + 1]?.start === tokens[i]!.end && /^[.!?…。！？"')\]»」』】）]/.test(tokens[i + 1]!.key)) i++
      const next = tokens[i + 1]
      const goesOn = next && (next.start === tokens[i]!.end || /^\p{Ll}/u.test(next.key))
      if (!goesOn || /^[。！？]/.test(key)) close(i + 1)
    }
  }
  close(tokens.length)
  return sentences
}

/** Some words and how often each is there, or pairs of characters where there are no words. */
type Bag = { words: Map<string, number>; size: number }

const weight = (word: string) => Math.min(word.length, 8)

function bagOf(tokens: Token[]): Bag {
  const words = new Map<string, number>()
  let size = 0
  for (const [i, { key }] of tokens.entries()) {
    if (!IS_WORD.test(key)) continue
    const word = IS_CHARACTER.test(key) ? key + (tokens[i + 1]?.key ?? "") : key.toLowerCase()
    words.set(word, (words.get(word) ?? 0) + 1)
    size += weight(word)
  }
  return { words, size }
}

/** How much two bags share, as long as that is at least this part of them. */
function shared(a: Bag | undefined, b: Bag | undefined, least: number) {
  if (!a || !b) return 0
  const [small, large] = a.words.size < b.words.size ? [a, b] : [b, a]
  let total = 0
  for (const [word, count] of small.words) total += Math.min(count, large.words.get(word) ?? 0) * weight(word)
  return total >= ((a.size + b.size) / 2) * least ? total : 0
}

/** Sentences that became one another, or that are not alike. */
type Group = { a: Token[]; b: Token[]; alike: boolean }

// How many sentences go together, from each side: one that only one side has, one that both have,
// and one that was split in two or joined from two.
const STEPS = [[1, 0], [0, 1], [1, 1], [1, 2], [2, 1]] as const
/** Sentences further apart than this are not compared, which keeps long texts quick. */
const NEAR = 60

/** Works out which sentences became which: the way that keeps the most words. */
function align(a: Token[][], b: Token[][]): Group[] {
  const width = b.length + 1
  const score = new Float64Array((a.length + 1) * width)
  const step = new Uint8Array((a.length + 1) * width)
  const withNext = (sentence: Token[], i: number, list: Token[][]) => {
    const next = list[i + 1]
    return next && !isBreak(sentence) && !isBreak(next) ? bagOf([...sentence, ...next]) : undefined
  }
  const [a1, b1] = [a.map(bagOf), b.map(bagOf)]
  const [a2, b2] = [a.map(withNext), b.map(withNext)]
  const longest = Math.max(a.length, b.length)

  for (let i = a.length; i >= 0; i--) {
    for (let j = b.length; j >= 0; j--) {
      const gains = [0, 0, 0, 0, 0]
      const [from, to] = [a[i], b[j]]
      if (from && to && Math.abs(i * b.length - j * a.length) <= NEAR * longest) {
        if (isBreak(from) && isBreak(to)) gains[2] = 1
        else if (!isBreak(from) && !isBreak(to)) {
          gains[2] = a1[i]!.size + b1[j]!.size ? shared(a1[i], b1[j], 0.3) : 1
          // A little less, so that one for one wins when they are as good.
          gains[3] = shared(a1[i], b2[j], 0.5) - 4
          gains[4] = shared(a2[i], b1[j], 0.5) - 4
        }
      }
      let best = i === a.length && j === b.length ? 0 : -1
      for (const [kind, [x, y]] of STEPS.entries()) {
        const gain = gains[kind]!
        if (i + x > a.length || j + y > b.length || (kind > 1 && gain <= 0)) continue
        const total = gain + score[(i + x) * width + j + y]!
        if (total <= best) continue
        best = total
        step[i * width + j] = kind
      }
      score[i * width + j] = best
    }
  }

  const groups: Group[] = []
  let gone: Token[][] = []
  let come: Token[][] = []
  // What lies between two sentences that both sides have. As many on each side replace each other
  // one by one, and anything else is one change.
  function flush() {
    if (gone.length === come.length && ![...gone, ...come].some(isBreak)) {
      gone.forEach((sentence, k) => groups.push({ a: sentence, b: come[k]!, alike: false }))
    } else groups.push({ a: gone.flat(), b: come.flat(), alike: false })
    gone = []
    come = []
  }
  for (let i = 0, j = 0; i < a.length || j < b.length; ) {
    const [x, y] = STEPS[step[i * width + j]!]!
    const [from, to] = [a.slice(i, i + x), b.slice(j, j + y)]
    if (x && y) {
      flush()
      groups.push({ a: from.flat(), b: to.flat(), alike: true })
    } else {
      gone.push(...from)
      come.push(...to)
    }
    i += x
    j += y
  }
  flush()
  return groups
}

/** How much there is to read in some tokens, in words. */
const reading = (tokens: Token[]) =>
  tokens.reduce((sum, { key }) => sum + (IS_CHARACTER.test(key) ? 0.5 : IS_WORD.test(key) ? Math.min(key.length, 4) / 4 : 0), 0)

const sizeOf = (run: Run) => Math.max(reading(run.a), reading(run.b))

/** Compares two sentences word by word, then tidies up, so that a change is what a person would call one. */
function compareWords({ a, b, alike }: Group, whole: boolean): Run[] {
  if (!alike) return [{ same: false, a, b }]
  const runs: Run[] = []
  let [x, y] = [0, 0]
  for (const [i, j] of match(a.map((t) => t.key), b.map((t) => t.key))) {
    if (i > x || j > y) runs.push({ same: false, a: a.slice(x, i), b: b.slice(y, j) })
    const last = runs.at(-1)
    if (last?.same) {
      last.a.push(...a.slice(i, i + 1))
      last.b.push(...b.slice(j, j + 1))
    } else if (i < a.length) runs.push({ same: true, a: a.slice(i, i + 1), b: b.slice(j, j + 1) })
    x = i + 1
    y = j + 1
  }

  // Two changes with next to nothing between them, such as a space, a comma or "of", are one.
  for (let i = 1; i < runs.length - 1; i++) {
    const [left, run, right] = runs.slice(i - 1, i + 2)
    if (!left || !run?.same || !right) continue
    if (reading(run.a) > Math.max(Math.min(sizeOf(left), sizeOf(right)) / 3, 0.5)) continue
    runs.splice(i - 1, 3, {
      same: false,
      a: [...left.a, ...run.a, ...right.a],
      b: [...left.b, ...run.b, ...right.b],
    })
    // It is larger now, so look again at what is on either side of it.
    i = Math.max(0, i - 3)
  }

  // A sentence of which little is left, or only in pieces, reads better whole.
  const changes = runs.filter((run) => !run.same).length
  const kept = runs.reduce((sum, run) => sum + (run.same ? reading(run.a) : 0), 0)
  const inPieces = kept < Math.min(reading(a), reading(b)) / 2 || kept < (changes - 1) * 2
  return changes && (whole || inPieces) ? [{ same: false, a, b }] : runs
}

/** The spaces at a place in a text. Those before a line break are part of the break. */
const spaceAt = (text: string, at: number) => /^[^\S\n]+(?=\S|$)/.exec(text.slice(at))?.[0] ?? ""

/** Compares two texts: what stays the same and what changes, in order. `shown` is what there was until now. */
function compare(before: string, after: string, granularity: Granularity, shown?: Part[]): Part[] {
  const [a, b] = [sentencesOf(before), sentencesOf(after)]
  const parts: Part[] = []
  // How far into each text the parts have come.
  let [atA, atB] = [0, 0]

  function keep(textA: string, textB: string) {
    const last = parts.at(-1)
    if (last?.same) {
      last.before += textA
      last.after += textB
    } else parts.push({ same: true, id: `${parts.length}`, before: textA, after: textB })
    atA += textA.length
    atB += textB.length
  }

  function add(run: Run) {
    const last = parts.at(-1)
    const [spaceA, spaceB] = [spaceAt(before, atA), spaceAt(after, atB)]
    // Spaces that both sides have stay. One that only one side has goes with the change beside it.
    if (spaceA && spaceB) keep(spaceA, spaceB)
    else if (last && !last.same && run.same) {
      last.removed += spaceA
      last.added += spaceB
      atA += spaceA.length
      atB += spaceB.length
    }
    const removed = before.slice(atA, run.a.at(-1)?.end ?? atA)
    const added = after.slice(atB, run.b.at(-1)?.end ?? atB)
    if (run.same) return keep(removed, added)
    parts.push({ same: false, id: "", removed, added })
    atA += removed.length
    atB += added.length
  }

  // Long sentences that stayed as they were hold the rest in place. Short ones could be anywhere.
  const named = (sentences: Token[][], side: string) =>
    sentences.map((sentence, i) => {
      const words = sentence.map((token) => token.key).join(" ")
      return words.length < 40 ? `${side}${i}` : words
    })
  let [x, y] = [0, 0]
  for (const [i, j] of match(named(a, "a"), named(b, "b"))) {
    const groups = align(a.slice(x, i), b.slice(y, j))
    for (const group of [...groups, { a: a[i] ?? [], b: b[j] ?? [], alike: true }]) {
      for (const run of compareWords(group, granularity === "sentence")) {
        if (run.a.length || run.b.length) add(run)
      }
    }
    x = i + 1
    y = j + 1
  }
  if (atA < before.length || atB < after.length) keep(before.slice(atA), after.slice(atB))

  // A change is known by its words, so that one that is in the next text too stays as it is.
  const known = shown && new Set(shown.map((part) => part.id))
  const times = new Map<string, number>()
  for (const part of parts) {
    if (part.same) continue
    const name = `${part.removed} → ${part.added}`
    const nth = times.get(name) ?? 0
    times.set(name, nth + 1)
    part.id = `${name} ${nth}`
    part.fresh = known !== undefined && !known.has(part.id)
  }
  return parts
}

/* ─── Laying out ────────────────────────────────────────────────────────────── */

const isOpen = (part: Part) => !part.same && !part.choice

/** The text as it stands. */
function textOf(parts: Part[]) {
  const all = parts.every((part) => part.same || part.choice === "accepted")
  return parts
    .map((part) => (part.same ? (all ? part.after : part.before) : part.choice === "accepted" ? part.added : part.removed))
    .join("")
}

/** Which of the texts is shown: both in one, or one of two side by side. */
type Side = "both" | "before" | "after"

/**
 * Some words of a part. Once it is decided, those that stay settle in and the others leave. Side
 * by side, a gap in the new text shows where words were taken out of the old.
 */
type Piece = { of: "same" | "removed" | "added"; text: string; state: "open" | "gap" | "leaving" | "settling" | "settled" }

/** What one part puts into one paragraph. `nth` counts the paragraphs that it is in. */
type Chunk = { part: number; nth: number; pieces: Piece[] }
type Paragraph = Chunk[]

const BREAK = /[^\S\n]*\n[^\S\n]*\n\s*/

/** A break with no words around it gets a mark, or there would be nothing to see. */
function withMark(text: string) {
  if (text.trim() || !text.includes("\n")) return text
  return (BREAK.test(text) ? "¶" : "↵") + text
}

function piecesOf({ removed, added, choice, closed }: Change, side: Side): Piece[] {
  const settled = closed ? "settled" : "settling"
  const pieces: Piece[] = []
  if (choice === "rejected") pieces.push({ of: "removed", text: removed, state: settled })
  else if (side === "after" && !added && !choice) pieces.push({ of: "removed", text: "", state: "gap" })
  else if (side !== "after" && !closed) {
    pieces.push({ of: "removed", text: withMark(removed), state: choice ? "leaving" : "open" })
  }
  if (choice === "accepted") pieces.push({ of: "added", text: added, state: settled })
  else if (side !== "before" && !closed) {
    pieces.push({ of: "added", text: withMark(added), state: choice ? "leaving" : "open" })
  }
  return pieces
}

/** What a paragraph goes by: a part of it that stays, whatever is decided, or it would lose focus. */
function nameOf(paragraph: Paragraph, parts: Part[]) {
  const { part, nth } = paragraph.find((chunk) => parts[chunk.part]!.same) ?? paragraph[0]!
  return `${parts[part]!.id}/${nth}`
}

const isBlank = (paragraph: Paragraph) => paragraph.every(({ pieces }) => pieces.every(({ state }) => state === "gap"))

/** The paragraphs of each side, in rows that begin level. */
function layOut(parts: Part[], sides: Side[]): Paragraph[][][] {
  const rows: Paragraph[][][] = []
  let row: Paragraph[][] = []
  const beginRow = () => rows.push((row = sides.map(() => [[]])))
  beginRow()

  const counts = sides.map(() => new Map<number, number>())
  function put(s: number, part: number, piece: Piece) {
    if (!piece.text && piece.state !== "gap") return
    const paragraph = row[s]!.at(-1)!
    const last = paragraph.at(-1)
    if (last?.part === part) {
      last.pieces.push(piece)
      return
    }
    const nth = counts[s]!.get(part) ?? 0
    counts[s]!.set(part, nth + 1)
    paragraph.push({ part, nth, pieces: [piece] })
  }

  for (const [index, part] of parts.entries()) {
    if (part.same) {
      // Both sides go on to the next paragraph together.
      const texts = sides.map((side) => (side === "after" ? part.after : part.before).split(BREAK))
      texts[0]?.forEach((_, k) => {
        if (k) beginRow()
        texts.forEach((text, s) => put(s, index, { of: "same", text: text[k] ?? "", state: "settled" }))
      })
      continue
    }
    sides.forEach((side, s) => {
      for (const piece of piecesOf(part, side)) {
        piece.text.split(BREAK).forEach((text, k) => {
          if (k) row[s]!.push([])
          put(s, index, { ...piece, text })
        })
      }
    })
    // After a paragraph that only one side has, both are at the start of the next.
    if (row.every((paragraphs) => isBlank(paragraphs.at(-1)!))) beginRow()
  }
  return rows.map((sides) => sides.map((paragraphs) => paragraphs.filter((paragraph) => paragraph.length)))
}

/* ─── Showing ───────────────────────────────────────────────────────────────── */

const SPOKEN: Record<string, string> = {
  ".": "full stop",
  ",": "comma",
  ";": "semicolon",
  ":": "colon",
  "!": "exclamation mark",
  "?": "question mark",
  "-": "hyphen",
  "–": "dash",
  "—": "dash",
  "…": "ellipsis",
}

/** Some text as it is said. A screen reader would skip a comma on its own. */
function say(text: string) {
  const words = text.trim().replace(/\s+/g, " ")
  if (words) return SPOKEN[words] ?? words.replace(/^[,;:] | ?[,;:]$/g, "")
  return BREAK.test(text) ? "paragraph break" : text.includes("\n") ? "line break" : ""
}

/** What a change is: "Replace fast with quick". */
function describe({ removed, added }: Change) {
  const [from, to] = [say(removed), say(added)]
  return from && to ? `Replace ${from} with ${to}` : from ? `Remove ${from}` : `Add ${to}`
}

// Red from the theme, and its own green or one made from that red.
const TINT = {
  removed: "[--tint:var(--destructive)]",
  added: "[--tint:var(--positive,oklch(from_var(--destructive)_l_calc(c*0.7)_155))]",
}

/** Words that stay begin in the colour of their change, and it fades. */
function fade(node: HTMLElement | null) {
  if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  node.animate(
    [
      {
        color: "color-mix(in oklab, var(--tint) 70%, var(--foreground))",
        backgroundColor: "color-mix(in oklab, var(--tint) 12%, transparent)",
        offset: 0,
      },
    ],
    { duration: 700, easing: "ease-out" }
  )
}

interface WordsProps {
  piece: Piece
  /** More of the change follows, to keep clear of. */
  followed: boolean
  fresh?: boolean
  /** The whole paragraph leaves, so the words need not shrink. */
  folds: boolean
  reduce: boolean
}

function Words({ piece, followed, fresh, folds, reduce }: WordsProps) {
  const { of, text, state } = piece
  if (of === "same") return text
  if (state === "settling" || state === "settled") {
    return (
      <span ref={state === "settling" ? fade : undefined} className={cn("rounded-[0.2em]", TINT[of])}>
        {text}
      </span>
    )
  }
  if (state === "gap") {
    return (
      <span
        aria-hidden
        className={cn("mx-px inline-block h-[1.1em] w-0.5 rounded-full bg-(--tint) align-[-0.2em]", TINT[of])}
      />
    )
  }
  // The tint keeps to the words. The spaces around them come and go with them, but are not tinted.
  const [, start, words, end] = /^(\s*)([^]*?)(\s*)$/.exec(text)!
  if (!words) return text
  const Tag = of === "removed" ? motion.del : motion.ins
  const leaving = state === "leaving"
  return (
    <Tag
      aria-hidden={leaving || undefined}
      initial={fresh ? { opacity: 0 } : false}
      animate={leaving && !folds ? { opacity: 0, fontSize: 0 } : { opacity: 1 }}
      transition={leaving ? { duration: reduce ? 0 : CLOSE / 1000, ease: EASE } : { duration: 0.4, ease: EASE }}
      className="no-underline"
    >
      {start}
      <span
        className={cn(
          "-mx-[0.12em] rounded-[0.2em] box-decoration-clone px-[0.12em] py-[0.08em] transition-colors",
          "bg-[color-mix(in_oklab,var(--tint)_12%,transparent)] text-[color-mix(in_oklab,var(--tint)_70%,var(--foreground))] group-data-active/change:bg-[color-mix(in_oklab,var(--tint)_22%,transparent)]",
          "decoration-[color-mix(in_oklab,var(--tint)_65%,transparent)] decoration-1 underline-offset-[0.2em]",
          of === "removed" ? "line-through" : "underline",
          TINT[of]
        )}
      >
        <span className="sr-only select-none">{of} </span>
        {words}
      </span>
      {end}
      {followed ? <span className="inline-block w-[0.3em]" /> : null}
    </Tag>
  )
}

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
/** Between a change and its buttons, and between those and the edge of the window, in px. */
const MARGIN = 6

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/** A place on the screen, in px. */
type Point = { x: number; y: number }

/** A change that the pointer is on, and where it came upon it. */
type Hover = { name: string; pointer: Point }

/**
 * Puts the buttons above a change, or under it where the pointer is nearer to its end or there is no
 * room: not past the edge of the window, nor over the buttons for all of them.
 */
function place(bar: HTMLElement, change: Element, pointer?: Point) {
  const lines = Array.from(change.getClientRects()).filter((line) => line.width > 1)
  const first = lines[0] ?? change.getBoundingClientRect()
  const last = lines.at(-1) ?? first
  const { clientWidth, clientHeight } = document.documentElement
  const { offsetWidth: width, offsetHeight: height } = bar
  const bounds = change.closest("[data-slot='text-diff']")?.querySelector("[data-all]")?.getBoundingClientRect()
  const ceiling = Math.max(MARGIN, (bounds?.bottom ?? 0) - MARGIN)
  const under =
    first.top - height - MARGIN < ceiling || (pointer !== undefined && pointer.y > Math.max(first.bottom, last.top))
  const line = under ? last : first
  const start = getComputedStyle(change).direction === "rtl" ? line.right - width : line.left
  const left = pointer ? clamp(pointer.x - width / 2, line.left, Math.max(line.left, line.right - width)) : start
  const top = under ? line.bottom + MARGIN : line.top - height - MARGIN
  bar.style.left = `${Math.round(clamp(left, MARGIN, clientWidth - width - MARGIN))}px`
  bar.style.top = `${Math.round(clamp(top, MARGIN, clientHeight - height - MARGIN))}px`
}

interface ChoicesProps {
  onChoose: (choice: Choice, from: Element) => void
  onDismiss: () => void
  /** Where the pointer came upon the change. */
  pointer?: Point
  /** Whether the change has focus, so that its keys work. */
  focused: boolean
  /** The text around it is closing up. */
  moving: boolean
}

/** Accept and Reject, beside the change that comes before them in the document. */
function Choices({ onChoose, onDismiss, pointer, focused, moving }: ChoicesProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()

  React.useLayoutEffect(() => {
    const bar = ref.current
    const change = bar?.previousElementSibling
    if (!bar || !change) return
    // In the top layer, so nothing clips it. A popover has no size until it is shown.
    if (typeof bar.showPopover === "function" && !bar.matches(":popover-open")) bar.showPopover()
    const update = () => place(bar, change, pointer)
    update()
    let frame = 0
    function follow() {
      update()
      frame = requestAnimationFrame(follow)
    }
    if (moving) follow()
    // Out of sight when its change is, as where a box scrolled it away.
    const seen = new IntersectionObserver(([entry]) => {
      bar.style.visibility = entry?.isIntersecting === false ? "hidden" : ""
    })
    seen.observe(change)
    const resized = new ResizeObserver(update)
    resized.observe(change.closest("p") ?? change)
    window.addEventListener("scroll", update, { capture: true, passive: true })
    window.addEventListener("resize", update)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      resized.disconnect()
      window.removeEventListener("scroll", update, { capture: true })
      window.removeEventListener("resize", update)
    }
  }, [pointer, moving])

  // Escape puts them away and does nothing else. The window sees a key first, while it is
  // capturing, ahead of a dialog that the text is in. A tap elsewhere puts them away too: blur is
  // not enough, because iOS keeps focus where it is when plain text is tapped.
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.isComposing) return
      event.preventDefault()
      event.stopPropagation()
      onDismiss()
    }
    // On the way up, as a finger that scrolls goes down too.
    function onPointerUp(event: PointerEvent) {
      if (!ref.current?.parentElement?.contains(event.target as Node)) onDismiss()
    }
    window.addEventListener("keydown", onKeyDown, true)
    document.addEventListener("pointerup", onPointerUp)
    return () => {
      window.removeEventListener("keydown", onKeyDown, true)
      document.removeEventListener("pointerup", onPointerUp)
    }
  }, [onDismiss])

  return (
    <motion.span
      ref={ref}
      popover="manual"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 400, damping: 32 }}
      // A press leaves focus where it is, and does not count as one on the change.
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => event.stopPropagation()}
      // Its own text styles, or it would take them from the text it is in.
      className="fixed inset-auto z-50 m-0 flex w-max cursor-default gap-0.5 overflow-visible rounded-lg border bg-popover p-0.5 text-sm leading-none font-medium tracking-normal text-popover-foreground normal-case shadow-lg"
    >
      {(["accepted", "rejected"] as const).map((choice) => (
        <button
          key={choice}
          type="button"
          // Tab goes from change to change, where A and R do the same.
          tabIndex={-1}
          onClick={(event) => onChoose(choice, event.currentTarget)}
          className={cn(
            "inline-flex h-7 items-center gap-2 rounded-md px-2.5 whitespace-nowrap transition-colors hover:bg-muted pointer-coarse:h-11 pointer-coarse:px-4",
            focusRing
          )}
        >
          {choice === "accepted" ? "Accept" : "Reject"}
          {focused ? (
            <span aria-hidden className="text-xs font-normal text-muted-foreground pointer-coarse:hidden">
              {choice === "accepted" ? "A" : "R"}
            </span>
          ) : null}
        </button>
      ))}
    </motion.span>
  )
}

/** Moves focus on from a change that was decided, or from all of them, to the next one or the count. Says which. */
function focusNext(root: Element | null, index: number | null) {
  const stops = Array.from(root?.querySelectorAll<HTMLElement>("[data-stop]") ?? [])
  const at = stops.findIndex((stop) => stop.dataset.stop === `${index}`)
  const next = index === null ? undefined : (stops[at + 1] ?? stops.find((_, i) => i !== at))
  const target = next ?? root?.querySelector<HTMLElement>("[data-count]")
  target?.focus()
  return next ? `[data-stop="${next.dataset.stop}"]` : "[data-count]"
}

/**
 * What changed between two versions of a text: what goes is struck through, what comes is
 * underlined, and each change is what a person would call one. With onResolve, each can be accepted
 * or rejected by mouse, touch or keyboard, and the text closes up around it.
 */
export function TextDiff({
  before,
  after,
  mode = "inline",
  granularity = "word",
  onResolve,
  className,
  ref,
  ...props
}: TextDiffProps) {
  const id = React.useId()
  const reduce = useReducedMotion() ?? false
  const [stored, setShown] = React.useState(() => ({
    before,
    after,
    granularity,
    parts: compare(before, after, granularity),
  }))
  // The change whose buttons show is the one that the pointer rests on, or else the one with focus.
  // Each is named by its side and its place among the parts: "both 3".
  const [over, setOver] = React.useState<Hover | null>(null)
  const [hovered, setHovered] = React.useState<Hover | null>(null)
  const [focused, setFocused] = React.useState<string | null>(null)

  let shown = stored
  if (before !== shown.before || after !== shown.after || granularity !== shown.granularity) {
    // An app that keeps the text hands back what onResolve gave it, and that is not a new text.
    const text = textOf(shown.parts)
    const known =
      before === text &&
      granularity === shown.granularity &&
      (after === shown.after || (after === text && !shown.parts.some(isOpen)))
    shown = { before, after, granularity, parts: known ? shown.parts : compare(before, after, granularity, shown.parts) }
    setShown(shown)
  }
  const { parts } = shown
  const left = parts.filter(isOpen).length
  const sides: Side[] = mode === "split" ? ["before", "after"] : ["both"]
  const rows = layOut(parts, sides)

  // A change that was decided closes up, and from then on it is text like any other.
  const closing = parts.some((part) => !part.same && part.choice && !part.closed)
  React.useEffect(() => {
    if (!closing) return
    const close = (part: Part): Part => (part.same || !part.choice ? part : { ...part, closed: true })
    const timeout = window.setTimeout(
      () => setShown((now) => ({ ...now, parts: now.parts.map(close) })),
      reduce ? 0 : CLOSE
    )
    return () => window.clearTimeout(timeout)
  }, [closing, parts, reduce])

  // It takes a moment, so that crossing the text does not bring the buttons up, and the pointer can
  // get to them. On the way back from them, they stay where they are.
  React.useEffect(() => {
    const timeout = window.setTimeout(
      () => setHovered((now) => (now && now.name === over?.name ? now : over)),
      over ? 60 : 160
    )
    return () => window.clearTimeout(timeout)
  }, [over])

  // What got focus after a decision, which gets it again if the text it is in closes up, as where
  // two paragraphs become one.
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!)
  const wanted = React.useRef("")
  React.useLayoutEffect(() => {
    if (!wanted.current || document.activeElement !== document.body) return
    rootRef.current?.querySelector<HTMLElement>(wanted.current)?.focus({ preventScroll: true })
  })
  React.useEffect(() => {
    const timeout = window.setTimeout(() => {
      wanted.current = ""
    }, 2 * CLOSE)
    return () => window.clearTimeout(timeout)
  }, [parts])

  const dismiss = React.useCallback(() => {
    setOver(null)
    setHovered(null)
    setFocused(null)
  }, [])

  // Next.js keeps a page that is left, and the buttons would still be there on the way back.
  React.useLayoutEffect(() => dismiss, [dismiss])

  /** Decides one change, or all that are left. */
  function decide(choice: Choice, index: number | null, from: Element) {
    const next = parts.map((part, i): Part => {
      if (part.same || part.choice) return part
      if (index !== null && index !== i) return { ...part, fresh: false }
      // Only words close up. A break between paragraphs is there or not.
      return { ...part, fresh: false, choice, closed: !`${part.removed}${part.added}`.trim() }
    })
    wanted.current = focusNext(from.closest("[data-slot='text-diff']"), index)
    setOver(null)
    setHovered(null)
    setShown({ ...shown, parts: next })
    onResolve?.(textOf(next), next.filter(isOpen).length)
  }

  function renderChunk({ part: index, nth, pieces }: Chunk, side: Side, folds: boolean) {
    const part = parts[index]!
    const key = `${part.id}/${nth}`
    if (part.same) return <React.Fragment key={key}>{pieces[0]?.text}</React.Fragment>
    const words = pieces.map((piece, i) => (
      <Words
        key={piece.of}
        piece={piece}
        followed={i + 1 < pieces.length}
        fresh={part.fresh}
        folds={folds}
        reduce={reduce}
      />
    ))
    const name = `${side} ${index}`
    const active = hovered?.name ?? focused
    const canDecide = onResolve !== undefined && !part.choice
    // Tab stops once at each change, in the text that has them all.
    const stop: React.ComponentProps<"span"> & { "data-stop"?: number } =
      canDecide && nth === 0 && side !== "before"
        ? {
            role: "button",
            tabIndex: 0,
            "data-stop": index,
            "aria-label": describe(part),
            "aria-describedby": `${id}-keys`,
            onFocus: () => setFocused(name),
            onBlur: () => setFocused(null),
            onKeyDown: (event) => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
              const pressed = event.key.toLowerCase()
              if (["a", "enter", " "].includes(pressed)) decide("accepted", index, event.currentTarget)
              else if (pressed === "r" || pressed === "delete" || pressed === "backspace") {
                decide("rejected", index, event.currentTarget)
              } else return
              event.preventDefault()
              event.stopPropagation()
            },
            // An outline goes around all of its lines at once. A ring would go around each.
            className:
              "rounded-[0.2em] outline-none focus-visible:outline-[3px] focus-visible:outline-ring/50 focus-visible:outline-solid",
          }
        : {}
    const press: React.ComponentProps<"span"> = canDecide
      ? {
          className: "cursor-pointer",
          onPointerEnter: (event) => {
            if (event.pointerType !== "touch") setOver({ name, pointer: { x: event.clientX, y: event.clientY } })
          },
          onPointerLeave: () => setOver(null),
          onClick: (event) => {
            const root = event.currentTarget.closest("[data-slot='text-diff']")
            root?.querySelector<HTMLElement>(`[data-stop="${index}"]`)?.focus()
            setFocused(`${sides.at(-1)} ${index}`)
          },
        }
      : {}
    return (
      <span
        key={key}
        data-active={(canDecide && active?.endsWith(` ${index}`)) || undefined}
        {...press}
        className={cn("group/change", press.className)}
      >
        <span {...stop}>{words}</span>
        {canDecide && name === active && nth === 0 ? (
          <Choices
            pointer={hovered?.pointer}
            focused={name === focused}
            moving={closing}
            onDismiss={dismiss}
            onChoose={(choice, from) => decide(choice, index, from)}
          />
        ) : null}
      </span>
    )
  }

  function renderParagraph(paragraph: Paragraph, side: Side) {
    const folds = paragraph.every(({ pieces }) => pieces.every(({ state }) => state === "leaving"))
    return (
      <motion.p
        key={nameOf(paragraph, parts)}
        animate={folds ? { height: 0, paddingBottom: 0, opacity: 0 } : undefined}
        transition={{ duration: reduce ? 0 : CLOSE / 1000, ease: EASE }}
        // The space between paragraphs is part of them, so that it goes when they do.
        className={cn("pb-4 whitespace-pre-line", folds && "overflow-hidden")}
      >
        {paragraph.map((chunk) => renderChunk(chunk, side, folds))}
      </motion.p>
    )
  }

  return (
    <div
      ref={rootRef}
      data-slot="text-diff"
      className={cn("@container relative flex min-w-0 flex-col gap-4 leading-relaxed [overflow-wrap:anywhere]", className)}
      {...props}
    >
      {onResolve ? (
        <div data-all="" className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
          <p data-count="" role="status" tabIndex={-1} className="text-muted-foreground tabular-nums outline-none">
            {left === 1 ? "1 change left" : left ? `${left} changes left` : parts.length > 1 ? "No changes left" : "No changes"}
          </p>
          {left ? (
            <div className="flex gap-2">
              {(["accepted", "rejected"] as const).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={(event) => decide(choice, null, event.currentTarget)}
                  className={cn(
                    "relative inline-flex h-8 items-center rounded-lg border bg-background px-3 font-medium shadow-xs transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5",
                    focusRing
                  )}
                >
                  {choice === "accepted" ? "Accept all" : "Reject all"}
                </button>
              ))}
            </div>
          ) : null}
          <p id={`${id}-keys`} hidden>
            A accepts, R rejects
          </p>
        </div>
      ) : null}

      {mode === "split" ? (
        <div className="-mb-4 grid @xl:grid-cols-2" style={{ "--rows": rows.length + 1 } as React.CSSProperties}>
          {sides.map((side, s) => (
            <div
              key={side}
              role="group"
              aria-labelledby={`${id}-${side}`}
              className={cn(
                "grid min-w-0 @xl:row-[span_var(--rows)] @xl:grid-rows-subgrid",
                s === 0
                  ? "@xl:pe-6"
                  : "relative border-t pt-4 @xl:border-t-0 @xl:ps-6 @xl:pt-0 @xl:before:absolute @xl:before:start-0 @xl:before:top-0 @xl:before:bottom-4 @xl:before:w-px @xl:before:bg-border"
              )}
            >
              <p id={`${id}-${side}`} className="pb-3 text-xs font-medium text-muted-foreground">
                {side === "before" ? "Before" : "After"}
              </p>
              {rows.map((row, r) => {
                const all = row.flat()
                const named = all.find((paragraph) => paragraph.some(({ part }) => parts[part]!.same)) ?? all[0]
                return (
                  <div key={named ? nameOf(named, parts) : r} className="min-w-0">
                    {row[s]!.map((paragraph) => renderParagraph(paragraph, side))}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      ) : (
        <div className="-mb-4">
          {rows.flat(2).map((paragraph) => renderParagraph(paragraph, "both"))}
        </div>
      )}
    </div>
  )
}
