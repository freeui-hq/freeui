"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// The caret ships with the component; React 19 hoists this <style> into <head> once. Every chunk
// remounts the caret, so it holds still while text arrives and blinks only when the stream pauses.
const css = `@keyframes fui-stream-caret{50%{opacity:.2}}[data-fui-stream-caret]{animation:fui-stream-caret 1.1s ease-in-out .5s infinite}@media (prefers-reduced-motion:reduce){[data-fui-stream-caret]{animation:none}}`

export interface StreamingTextProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Everything received so far. While streaming, each update usually appends to the last. */
  text: string
  /** More text may still come: shows a caret after the last character and sets aria-busy. */
  streaming?: boolean
  /**
   * The reply was cut off before it finished, as by a Stop button. It keeps the look it had while
   * streaming, so bold or code left open still shows as bold or code instead of its marker.
   */
  stopped?: boolean
  /** Renders each citation marker such as [2], given the number inside it. Without it, markers stay text. */
  renderCitation?: (id: string) => React.ReactNode
}

// Every node is named by the offset in the text where it starts. The offset is also its React key,
// so a node keeps its DOM element while more text is appended after it.
type Inline =
  | { type: "text"; start: number; end: number }
  | { type: "code"; at: number; start: number; end: number }
  | { type: "strong"; at: number; children: Inline[] }
  | { type: "citation"; at: number; id: string }
type Line = { at: number; inlines: Inline[] }
/** A paragraph or a list item: lines joined by line breaks. */
type Lines = { at: number; lines: Line[] }
type Block =
  | ({ type: "paragraph" } & Lines)
  | { type: "list"; at: number; ordered: boolean; first: number; items: Lines[] }
  | { type: "code"; at: number; lang: string; start: number; end: number }

// A list item ("- " or "1. "), and the lines that open and close a fenced code block.
const ITEM = /^[ \t]*(?:(-)|(\d{1,9})\.)(?:[ \t]+|$)/
const FENCE = /^[ \t]*`{3,}(.*)$/
const FENCE_END = /^[ \t]*`{3,}[ \t]*$/
// While streaming, a tail whose meaning is still open waits for the next chunk, so nothing shows as
// one thing and then turns into another: line breaks at the end, * and ` that may open or close
// bold and code, and a line that may still become a list item or a code fence. With citations on,
// so does a [ or [2 that may still become a citation marker. A stopped reply keeps that tail
// hidden, so Stop changes nothing on screen.
const OPEN_TAIL = /(?:\n\s*|[*`]+|(?:^|\n)[ \t]*(?:\d{1,9}\.?|-|`{3}[^\n]*))$/
const OPEN_CITATION = /\[\d*$/
const CITATION = /^\[(\d+)\]/

function settle(text: string, cite: boolean) {
  let shown = text
  let tail: RegExpExecArray | null
  while ((tail = OPEN_TAIL.exec(shown) ?? (cite ? OPEN_CITATION.exec(shown) : null))) {
    shown = shown.slice(0, tail.index)
  }
  return shown
}

/**
 * Paragraphs, lists and code blocks, line by line. `open` marks the last line as unfinished, and
 * `cite` turns markers such as [2] into citations.
 */
function parse(text: string, open: boolean, cite: boolean) {
  const blocks: Block[] = []
  const lines = text.split("\n")
  let block: Block | undefined
  let blank = false
  let next = 0
  for (const [index, line] of lines.entries()) {
    const at = next
    const end = at + line.length
    next = end + 1
    if (block?.type === "code") {
      if (FENCE_END.test(line)) block = undefined
      else block.end = end
      continue
    }
    const fence = FENCE.exec(line)
    if (fence) {
      block = {
        type: "code",
        at,
        lang: fence[1]?.trim().split(/\s/)[0] ?? "",
        start: next,
        end: next,
      }
      blocks.push(block)
      continue
    }
    if (!line.trim()) {
      blank = true
      continue
    }
    const item = ITEM.exec(line)
    const unfinished = open && index === lines.length - 1
    const content = {
      at,
      inlines: inline(text, at + (item?.[0]?.length ?? 0), end, unfinished, cite),
    }
    if (item) {
      const ordered = item[2] !== undefined
      const entry = { at, lines: [content] }
      if (block?.type === "list" && block.ordered === ordered) {
        block.items.push(entry)
      } else {
        block = { type: "list", at, ordered, first: Number(item[2] ?? 1), items: [entry] }
        blocks.push(block)
      }
    } else if (block && !blank) {
      // A line right under a paragraph or a list item continues it, after a line break.
      const continued = block.type === "paragraph" ? block : block.items.at(-1)!
      continued.lines.push(content)
    } else {
      block = { type: "paragraph", at, lines: [content] }
      blocks.push(block)
    }
    blank = false
  }
  return blocks
}

/**
 * Bold, inline code and citations within one line. On an unfinished line, an unclosed bold or code
 * marker runs to the end of the line. Otherwise the marker is text, as in Markdown.
 */
function inline(text: string, start: number, end: number, open: boolean, cite: boolean): Inline[] {
  const nodes: Inline[] = []
  let from = start
  for (let i = start; i < end;) {
    const id = cite && text[i] === "[" ? CITATION.exec(text.slice(i, end))?.[1] : undefined
    if (id !== undefined) {
      if (from < i) nodes.push({ type: "text", start: from, end: i })
      nodes.push({ type: "citation", at: i, id })
      i = from = i + id.length + 2
      continue
    }
    const code = text[i] === "`"
    if (!code && !text.startsWith("**", i)) {
      i++
      continue
    }
    const marker = code ? 1 : 2
    const close = code ? text.indexOf("`", i + marker) : closeBold(text, i + marker, end)
    const closed = close !== -1 && close < end
    if (!closed && !open) {
      i += marker
      continue
    }
    const stop = closed ? close : end
    if (from < i) nodes.push({ type: "text", start: from, end: i })
    nodes.push(
      code
        ? { type: "code", at: i, start: i + marker, end: stop }
        : { type: "strong", at: i, children: inline(text, i + marker, stop, !closed, cite) }
    )
    i = from = closed ? stop + marker : end
  }
  if (from < end) nodes.push({ type: "text", start: from, end })
  return nodes
}

/** Where the ** that closes bold sits, skipping inline code; -1 when the line has none. */
function closeBold(text: string, from: number, end: number) {
  for (let i = from; i < end; i++) {
    if (text.startsWith("**", i)) return i
    if (text[i] === "`") {
      const close = text.indexOf("`", i + 1)
      if (close !== -1 && close < end) i = close
    }
  }
  return -1
}

/** Fades a node in once, as it mounts. A node that stays mounted is never animated again. */
function fadeIn(node: HTMLElement | null) {
  if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  node.animate(
    { opacity: [0, 1], filter: ["blur(3px)", "blur(0px)"] },
    { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  )
}

/**
 * Renders AI output that arrives in chunks. Only the newly appended part fades in; text already
 * on screen keeps its nodes. It understands paragraphs, line breaks, - and 1. lists, `code`,
 * **bold** and fenced code blocks, and renders everything as text, so output cannot inject HTML.
 * With renderCitation, markers such as [2] in the text render through it.
 */
export function StreamingText({
  text,
  streaming = false,
  stopped = false,
  renderCitation,
  className,
  ...props
}: StreamingTextProps) {
  const cite = renderCitation !== undefined
  // Windows line endings (\r\n) and old Mac ones (\r) read as \n, so fences and lists still parse.
  const lf = text.replace(/\r\n?/g, "\n")
  // A reply still arriving or cut off is unfinished. Only a finished one renders as written.
  const unfinished = streaming || stopped
  const shown = unfinished ? settle(lf, cite) : lf
  const blocks = React.useMemo(() => parse(shown, unfinished, cite), [shown, unfinished, cite])

  // Where each update's new text began (marks) and where the newest began (fresh). Text is cut into
  // pieces at the marks, so each piece keeps its node; pieces from fresh on fade in. Text that was
  // replaced rather than appended has no marks and nothing fresh, so it renders without animation.
  const [log, setLog] = React.useState(() => ({
    text: lf,
    length: shown.length,
    marks: [] as number[],
    fresh: shown.length,
  }))
  let { marks, fresh } = log
  if (lf !== log.text || shown.length !== log.length) {
    if (!lf.startsWith(log.text)) {
      marks = []
      fresh = shown.length
    } else if (shown.length > log.length) {
      marks = [...marks.filter((mark) => mark < log.length), log.length]
      fresh = log.length
    }
    setLog({ text: lf, length: shown.length, marks, fresh })
  }

  const enter = (at: number) => (at >= fresh ? fadeIn : undefined)

  const pieces = (start: number, end: number) => {
    if (start >= end) return []
    const cuts = [start, ...marks.filter((mark) => mark > start && mark < end)]
    return cuts.map((from, i) => (
      <span key={from} ref={enter(from)}>
        {shown.slice(from, cuts[i + 1] ?? end)}
      </span>
    ))
  }

  const inlines = (nodes: Inline[]): React.ReactNode[] =>
    nodes.flatMap((node) => {
      if (node.type === "text") return pieces(node.start, node.end)
      if (node.type === "citation") {
        return (
          <span key={`r${node.at}`} ref={enter(node.at)}>
            {renderCitation?.(node.id)}
          </span>
        )
      }
      if (node.type === "code") {
        return (
          <code
            key={`c${node.at}`}
            ref={enter(node.at)}
            className="rounded-md bg-muted px-1.5 py-0.5 text-[0.875em]"
          >
            {pieces(node.start, node.end)}
          </code>
        )
      }
      return (
        <strong key={`s${node.at}`} className="font-semibold">
          {inlines(node.children)}
        </strong>
      )
    })

  const withBreaks = ({ lines }: Lines, after: React.ReactNode) => [
    ...lines.flatMap((line, i) =>
      i ? [<br key={`b${line.at}`} />, ...inlines(line.inlines)] : inlines(line.inlines)
    ),
    after,
  ]

  const caret = streaming ? (
    <span
      key={`caret${shown.length}`}
      aria-hidden
      data-fui-stream-caret
      className="ml-px inline-block h-[1em] w-[2px] rounded-full bg-primary align-[-0.15em]"
    />
  ) : null

  return (
    <div
      data-slot="streaming-text"
      aria-busy={streaming}
      className={cn("leading-relaxed break-words [&>*+*]:mt-[0.75em]", className)}
      {...props}
    >
      {blocks.length === 0 ? caret : null}
      {blocks.map((block, index) => {
        const after = index === blocks.length - 1 ? caret : null
        if (block.type === "paragraph") {
          return <p key={`p${block.at}`}>{withBreaks(block, after)}</p>
        }
        if (block.type === "code") {
          return (
            <div
              key={`f${block.at}`}
              ref={enter(block.at)}
              className="overflow-hidden rounded-xl border bg-muted/50"
            >
              {block.lang ? (
                <div className="border-b px-3.5 py-1.5 font-mono text-xs text-muted-foreground">
                  {block.lang}
                </div>
              ) : null}
              <pre className="px-3.5 py-3 text-[0.875em] leading-relaxed whitespace-pre-wrap">
                <code>
                  {pieces(block.start, block.end)}
                  {after}
                </code>
              </pre>
            </div>
          )
        }
        const items = block.items.map((item, i) => (
          <li key={item.at} ref={enter(item.at)}>
            {withBreaks(item, i === block.items.length - 1 ? after : null)}
          </li>
        ))
        return block.ordered ? (
          <ol
            key={`l${block.at}`}
            start={block.first}
            className="list-decimal space-y-1 pl-[1.5em] marker:text-muted-foreground"
          >
            {items}
          </ol>
        ) : (
          <ul
            key={`l${block.at}`}
            className="list-disc space-y-1 pl-[1.25em] marker:text-muted-foreground"
          >
            {items}
          </ul>
        )
      })}
      <style href="fui-streaming-text" precedence="default">
        {css}
      </style>
    </div>
  )
}
