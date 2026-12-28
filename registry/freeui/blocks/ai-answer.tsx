"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedTooltip } from "@/registry/freeui/ui/animated-tooltip"
import { CopyButton } from "@/registry/freeui/ui/copy-button"
import { StreamingText } from "@/registry/freeui/ui/streaming-text"

export type AnswerSource = {
  /** What the answer's markers cite: [2] cites the source whose id is "2". */
  id: string
  title: string
  url: string
  /** The site's name. Its first letter is the badge. */
  site: string
  /** A line or two from the page, shown when a citation is hovered or focused. */
  snippet?: string
}

export interface AiAnswerProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** The question, shown as the heading. */
  question: string
  /** The answer so far, in light Markdown, with markers such as [2] that cite a source by id. */
  answer: string
  /** The pages the answer draws on. Cards and markers are numbered in this order. */
  sources: AnswerSource[]
  /** More of the answer may still come. Copy and the follow-ups wait until it ends. */
  streaming?: boolean
  /** Questions to ask next, shown as chips once the answer is complete. */
  followUps?: string[]
  /** Called with the follow-up someone picked. */
  onFollowUp?: (question: string) => void
}

const EASE = [0.22, 1, 0.36, 1] as const
const LABEL = "flex items-center gap-2 text-sm font-medium"
const ICON = "size-4 shrink-0 text-muted-foreground"

/**
 * The answer for the clipboard: bold and code marks dropped, markers kept as [n] with the numbers
 * people see on the cards, and the sources listed under it.
 */
function plainText(answer: string, sources: AnswerSource[]) {
  const numbers = new Map(sources.map((source, index) => [source.id, index + 1]))
  const text = answer
    .replace(/\*\*|`/g, "")
    .replace(/\[(\d+)\]/g, (marker, id: string) => (numbers.has(id) ? `[${numbers.get(id)}]` : marker))
    .trim()
  const list = sources.map((source, index) => `[${index + 1}] ${source.title}, ${source.url}`)
  return list.length ? `${text}\n\nSources\n${list.join("\n")}` : text
}

function SiteBadge({ site, className }: { site: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full font-semibold uppercase", className)}
    >
      {site.trim().charAt(0)}
    </span>
  )
}

function SourceCard({ source, number }: { source: AnswerSource; number: number }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Source ${number}: ${source.title}, ${source.site}`}
      // The row scrolls, which clips anything drawn outside a card, so the focus ring sits inside it.
      className="flex h-full flex-col justify-between gap-3 rounded-xl border bg-card p-3 text-card-foreground transition-colors outline-none hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
    >
      <span className="line-clamp-2 text-sm leading-snug font-medium">{source.title}</span>
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        <SiteBadge site={source.site} className="size-5 bg-accent text-[0.625rem] text-accent-foreground" />
        <span className="min-w-0 flex-1 truncate">{source.site}</span>
        <span className="tabular-nums">{number}</span>
      </span>
    </a>
  )
}

/** A numbered link to a source. Hover or keyboard focus shows the source; a click opens it. */
function Citation({ source, number }: { source: AnswerSource; number: number }) {
  return (
    <AnimatedTooltip
      className="w-72 px-3 py-2.5 leading-snug font-normal"
      content={
        <span className="flex flex-col gap-1 text-start">
          <span className="flex items-center gap-1.5 text-background/70">
            <SiteBadge site={source.site} className="size-4 bg-background/15 text-[0.5625rem] text-background" />
            {source.site}
          </span>
          {/* The link's name already says the title, so screen readers skip it here. */}
          <span aria-hidden className="font-medium">
            {source.title}
          </span>
          {source.snippet ? <span className="line-clamp-3 text-background/80">{source.snippet}</span> : null}
        </span>
      }
    >
      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Source ${number}: ${source.title}`}
        className="relative -top-px ml-0.5 inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-muted px-1 align-middle text-[0.6875rem] leading-none font-medium text-muted-foreground tabular-nums no-underline transition-colors outline-none hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {number}
      </a>
    </AnimatedTooltip>
  )
}

function FollowUps({
  questions,
  onFollowUp,
  headingRef,
}: {
  questions: string[]
  onFollowUp?: (question: string) => void
  headingRef: React.RefObject<HTMLHeadingElement | null>
}) {
  const reduce = useReducedMotion()
  const labelId = React.useId()
  const listRef = React.useRef<HTMLUListElement>(null)

  // A picked follow-up usually starts a new answer, which removes this list. The cleanup runs while
  // the list is still on the page, so focus moves to the new question instead of being lost.
  React.useLayoutEffect(() => {
    const list = listRef.current
    return () => {
      if (list?.contains(document.activeElement)) headingRef.current?.focus()
    }
  }, [headingRef])

  return (
    <div className="flex flex-col gap-3">
      <h3 id={labelId} className={LABEL}>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className={ICON}>
          <path d="M2.5 4h11M2.5 8h11M2.5 12h6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
        </svg>
        Follow-up questions
      </h3>
      <ul ref={listRef} role="list" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {questions.map((question, index) => (
          <motion.li
            key={question}
            className="max-w-full"
            // Both branches start from the same frame. Reduced motion only fades, all at once.
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              reduce
                ? { duration: 0.2, y: { duration: 0 } }
                : { duration: 0.45, delay: 0.08 + index * 0.06, ease: EASE }
            }
          >
            <button
              type="button"
              onClick={() => onFollowUp?.(question)}
              className="inline-flex max-w-full items-center gap-2 rounded-full border bg-background px-3.5 py-1.5 text-start text-sm text-pretty shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0 text-muted-foreground">
                <path
                  d="M4 3v4.5A1.5 1.5 0 0 0 5.5 9H12M9.5 6.5 12 9l-2.5 2.5"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {question}
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/**
 * An answer in the style of an AI search engine: the question, the sources as cards, the answer
 * streaming in with numbered citations that preview their source, then Copy and follow-up questions.
 */
export function AiAnswer({
  question,
  answer,
  sources,
  streaming = false,
  followUps = [],
  onFollowUp,
  className,
  ...props
}: AiAnswerProps) {
  const reduce = useReducedMotion()
  const sourcesId = React.useId()
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const done = !streaming && answer.trim() !== ""
  const index = new Map(sources.map((source, i) => [source.id, i]))

  return (
    <section
      data-slot="ai-answer"
      data-streaming={streaming || undefined}
      className={cn("flex w-full min-w-0 flex-col gap-8 text-foreground", className)}
      {...props}
    >
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-medium tracking-[-0.035em] text-balance outline-none sm:text-3xl"
      >
        {question}
      </h2>

      {sources.length ? (
        <div className="flex flex-col gap-3">
          <h3 id={sourcesId} className={LABEL}>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className={ICON}>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth={1.5} />
              <path
                d="M2 8h12M8 2c1.6 1.7 2.4 3.7 2.4 6s-.8 4.3-2.4 6c-1.6-1.7-2.4-3.7-2.4-6S6.4 3.7 8 2Z"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
            </svg>
            Sources
          </h3>
          {/* Columns share the width while they fit, then the row scrolls and snaps card by card. */}
          <ol
            role="list"
            aria-labelledby={sourcesId}
            className="grid snap-x snap-mandatory auto-cols-[minmax(12.5rem,1fr)] grid-flow-col gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:thin] sm:auto-cols-[minmax(10rem,1fr)]"
          >
            {sources.map((source, i) => (
              <li key={source.id} className="snap-start">
                <SourceCard source={source} number={i + 1} />
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <h3 className={LABEL}>
          <svg viewBox="0 0 16 16" aria-hidden className={ICON}>
            <path
              d="M8 1.5c.5 3.3 1.9 4.9 5 5.5-3.1.6-4.5 2.2-5 5.5-.5-3.3-1.9-4.9-5-5.5 3.1-.6 4.5-2.2 5-5.5Z"
              fill="currentColor"
            />
          </svg>
          Answer
        </h3>
        <StreamingText
          text={answer}
          streaming={streaming}
          className="text-base"
          renderCitation={(id) => {
            const i = index.get(id) ?? -1
            const source = sources[i]
            return source ? <Citation source={source} number={i + 1} /> : `[${id}]`
          }}
        />
        {done ? (
          <motion.div
            className="-ms-3 flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0.2 : 0.4, ease: EASE }}
          >
            <CopyButton aria-label="Copy answer" label="Copy" value={() => plainText(answer, sources)} />
          </motion.div>
        ) : null}
      </div>

      {done && followUps.length ? (
        <FollowUps questions={followUps} onFollowUp={onFollowUp} headingRef={headingRef} />
      ) : null}

      <p aria-live="polite" className="sr-only">
        {streaming ? "Answering" : done ? "Answer ready" : ""}
      </p>
    </section>
  )
}
