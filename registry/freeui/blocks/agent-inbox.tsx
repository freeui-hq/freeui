"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Kbd, useHotkeys } from "@/registry/freeui/ui/hotkeys"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { StatusBadge } from "@/registry/freeui/ui/status-badge"

/** Why a person is needed: to say yes, to answer, to look at a failure, or to read something over. */
export type InboxKind = "approval" | "question" | "failure" | "review"

export type InboxUrgency = "low" | "normal" | "high"

/** One thing waiting on a person. */
export type InboxItem = {
  /** Stable and unique. */
  id: string
  kind: InboxKind
  /** What is being asked, in a line: "Send the launch email to 1,240 people". */
  title: string
  /** The agent that is waiting, such as "Launch agent". */
  agent: string
  /** When it came in, written for people, such as "4m ago". */
  time: string
  /** Urgent things go first. Everything else keeps the order it came in. */
  urgency?: InboxUrgency
  /** A line or two of what it is about. */
  summary?: string
}

export interface AgentInboxProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children"
> {
  /** Everything waiting, in the order it came in. Take an item out once it is settled. */
  items: InboxItem[]
  /** Heading over the list. */
  title?: string
  /** Called when an approval is approved. A promise that rejects brings the row back. */
  onApprove?: (id: string) => void | Promise<unknown>
  /** Called when an approval is denied. A promise that rejects brings the row back. */
  onDeny?: (id: string) => void | Promise<unknown>
  /** Called with a question's answer. A promise that rejects brings the row back. */
  onAnswer?: (id: string, text: string) => void | Promise<unknown>
  /** Called when a failure is tried again. A promise that rejects brings the row back. */
  onRetry?: (id: string) => void | Promise<unknown>
  /** Called when a row is dismissed. A promise that rejects brings it back. */
  onDismiss?: (id: string) => void | Promise<unknown>
  /** Called with the id when a row's title is chosen, to open the whole thing. */
  onOpen?: (id: string) => void
  /** Whether J, K and A work. */
  hotkeys?: boolean
  /** Shown once nothing is waiting. */
  empty?: React.ReactNode
}

/** What was decided is being saved, or could not be. */
type Outcome = "gone" | "failed"

const KINDS: InboxKind[] = ["approval", "question", "failure", "review"]

/** Read before each title, since the marks only draw the kind. */
const KIND_WORDS: Record<InboxKind, string> = {
  approval: "Waiting for approval",
  question: "Question",
  failure: "Failed",
  review: "To read over",
}

/** The tab for each kind. */
const KIND_TABS: Record<InboxKind, string> = {
  approval: "Approvals",
  question: "Questions",
  failure: "Failures",
  review: "Reviews",
}

const RANK: Record<InboxUrgency, number> = { high: 0, normal: 1, low: 2 }

const EASE = [0.22, 1, 0.36, 1] as const
const SPRING = { type: "spring", stiffness: 400, damping: 36 } as const
/** A second press this soon after the first, in ms, was not meant for the next row. */
const SOON = 400

/** The id of the row something sits in, if it sits in one. */
const rowOf = (element: Element | null) =>
  element?.closest("[data-row]")?.getAttribute("data-row") ?? null

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
const button = cn(
  "bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium shadow-xs transition-colors pointer-coarse:h-10 pointer-coarse:text-sm",
  focusRing
)

/** The mark of each kind, in a box 16 wide and 16 tall. */
const MARKS: Record<InboxKind, React.ReactNode> = {
  approval: (
    <>
      <circle cx="8" cy="8" r="6.25" strokeWidth={1.5} />
      <path
        d="m5.25 8.25 2 2 3.5-4"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  question: (
    <>
      <path
        d="M13.75 9.5a2 2 0 0 1-2 2H6.5L3 14V4.5a2 2 0 0 1 2-2h6.75a2 2 0 0 1 2 2Z"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path
        d="M6.9 6.1a1.5 1.5 0 0 1 2.85.65c0 1-1.5 1.5-1.5 2.25"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </>
  ),
  failure: (
    <>
      <path d="M8 2.25 14.5 13.5h-13Z" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M8 6.5v3" strokeWidth={1.5} strokeLinecap="round" />
      <circle cx="8" cy="11.6" r="0.85" fill="currentColor" stroke="none" />
    </>
  ),
  review: (
    <>
      <path
        d="M3.25 3.5a1.5 1.5 0 0 1 1.5-1.5H9l3.75 3.75v8.25a1.5 1.5 0 0 1-1.5 1.5H4.75a1.5 1.5 0 0 1-1.5-1.5Z"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path
        d="M9 2v4h3.75M6 9.5h4M6 12h2.5"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
}

const MARK_COLORS: Record<InboxKind, string> = {
  approval: "text-primary",
  question: "text-muted-foreground",
  failure: "text-destructive",
  review: "text-muted-foreground",
}

function Mark({ kind }: { kind: InboxKind }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      aria-hidden
      className={cn("mt-0.5 size-4 shrink-0", MARK_COLORS[kind])}
    >
      {MARKS[kind]}
    </svg>
  )
}

/** The answer to a question, in a field under its row. It stays, so a draft survives being closed. */
function AnswerForm({
  open,
  label,
  onSubmit,
  onCancel,
}: {
  open: boolean
  label: string
  onSubmit: (text: string, time: number) => void
  onCancel: () => void
}) {
  const id = React.useId()
  const field = React.useRef<HTMLTextAreaElement>(null)
  const [text, setText] = React.useState("")

  // To the field when it opens, not when the row first renders.
  React.useEffect(() => {
    if (open) field.current?.focus()
  }, [open])

  function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (text.trim()) onSubmit(text.trim(), event.timeStamp)
  }

  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-2 pt-2.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        ref={field}
        id={id}
        value={text}
        rows={2}
        placeholder="Thursday morning works. Keep it to one email."
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) submit(event)
          if (event.key === "Escape") {
            event.stopPropagation()
            onCancel()
          }
        }}
        className={cn(
          "bg-background placeholder:text-muted-foreground w-full resize-none rounded-lg border px-3 py-2 text-base sm:text-sm",
          "focus-visible:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]"
        )}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={!text.trim()}
          className={cn(
            button,
            "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary dark:bg-primary dark:hover:bg-primary border-transparent hover:opacity-90 disabled:opacity-50"
          )}
        >
          Send
          <Kbd keys="mod+enter" aria-hidden className="pointer-coarse:hidden" />
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={cn(button, "border-transparent bg-transparent shadow-none dark:bg-transparent dark:hover:bg-muted")}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

/**
 * Everything waiting on a person across every agent: approvals, questions, failures and things to
 * read over, urgent first, with the quick answer on the row itself. Rows leave as they are settled
 * and come back if the app could not save it. It can all be done by keyboard.
 */
export function AgentInbox({
  items,
  title = "Waiting on you",
  onApprove,
  onDeny,
  onAnswer,
  onRetry,
  onDismiss,
  onOpen,
  hotkeys = true,
  empty,
  className,
  ref,
  ...props
}: AgentInboxProps) {
  const id = React.useId()
  const reduce = useReducedMotion() ?? false
  const root = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(ref, () => root.current!)
  const emptyRef = React.useRef<HTMLDivElement>(null)
  // What each row can be reached by: its title button, or the row itself where titles do not open.
  const stops = React.useRef(new Map<string, HTMLElement | null>())

  // A settled row goes at once, and comes back if the app could not save it. It is forgotten once
  // the app has taken the item out, as the same thing may come back to the inbox later.
  const [outcomes, setOutcomes] = React.useState<Record<string, Outcome>>({})
  const known = Object.entries(outcomes).filter(([which]) =>
    items.some((item) => item.id === which)
  )
  if (known.length < Object.keys(outcomes).length) setOutcomes(Object.fromEntries(known))

  const waiting = items
    .filter((item) => outcomes[item.id] !== "gone")
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        RANK[a.item.urgency ?? "normal"] - RANK[b.item.urgency ?? "normal"] || a.index - b.index
    )
    .map(({ item }) => item)

  const [filter, setFilter] = React.useState<InboxKind | "all">("all")
  // Nothing of that kind is left, so the filter would hide everything.
  if (filter !== "all" && !waiting.some((item) => item.kind === filter)) setFilter("all")
  const shown = filter === "all" ? waiting : waiting.filter((item) => item.kind === filter)

  const [answering, setAnswering] = React.useState("")
  const [said, setSaid] = React.useState("")
  const [startedEmpty] = React.useState(items.length === 0)
  const last = React.useRef(-Infinity)
  // Set while a row is on its way out with nothing to take its place.
  const toEmpty = React.useRef(false)

  const tabs = [
    { value: "all", label: "All", hint: waiting.length ? String(waiting.length) : undefined },
    ...KINDS.filter((kind) => waiting.some((item) => item.kind === kind)).map((kind) => ({
      value: kind,
      label: KIND_TABS[kind],
      hint: String(waiting.filter((item) => item.kind === kind).length),
    })),
  ]

  /** Settles a row: it leaves, the app is told, and it comes back if that could not be saved. */
  function settle(
    item: InboxItem,
    verb: string,
    run: () => void | Promise<unknown>,
    time?: number
  ) {
    // A double click, or Enter held down, is one decision and not two.
    if (time !== undefined) {
      if (time - last.current < SOON) return
      last.current = time
    }
    const place = shown.findIndex((each) => each.id === item.id)
    const next = shown[place + 1] ?? shown[place - 1]
    // Focus sits on a button of the row that is leaving, so it moves on to the row that takes its
    // place, which is on the page already. With none, the empty state takes it once it is there.
    if (rowOf(document.activeElement) === item.id) {
      if (next) stops.current.get(next.id)?.focus()
      else toEmpty.current = true
    }
    setAnswering((open) => (open === item.id ? "" : open))
    setOutcomes((all) => ({ ...all, [item.id]: "gone" }))
    const left = waiting.length - 1
    setSaid(`${verb}: ${item.title}. ${left ? `${left} waiting.` : "Nothing is waiting."}`)
    Promise.resolve()
      .then(run)
      .catch(() => {
        setOutcomes((all) => ({ ...all, [item.id]: "failed" }))
        setSaid(`Not saved: ${item.title}.`)
      })
  }

  function approve(item: InboxItem, time?: number) {
    if (item.kind !== "approval" || !onApprove) return
    settle(item, "Approved", () => onApprove(item.id), time)
  }

  useHotkeys(
    {
      j: () => move(1),
      k: () => move(-1),
      a: ({ timeStamp }) => {
        const item = shown.find((each) => each.id === rowOf(document.activeElement))
        if (item) approve(item, timeStamp)
      },
    },
    { enabled: hotkeys && shown.length > 0, repeat: ["j", "k"], within: root }
  )

  /** Moves focus to the row before or after the one that has it, or to the first or the last. */
  function move(step: number) {
    const at = shown.findIndex((each) => each.id === rowOf(document.activeElement))
    const next = shown[at === -1 ? (step > 0 ? 0 : shown.length - 1) : at + step]
    if (next) stops.current.get(next.id)?.focus()
  }

  const isEmpty = waiting.length === 0
  React.useEffect(() => {
    if (!isEmpty || !toEmpty.current) return
    toEmpty.current = false
    if (document.activeElement === document.body) emptyRef.current?.focus()
  }, [isEmpty])

  return (
    <section
      ref={root}
      data-slot="agent-inbox"
      aria-labelledby={`${id}-title`}
      className={cn(
        "bg-card text-card-foreground flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      <header className="flex flex-col gap-3 px-4 pt-4 pb-3 sm:px-5">
        <div className="flex items-center gap-2">
          <h2 id={`${id}-title`} className="text-sm font-medium">
            {title}
          </h2>
          <span className="bg-muted text-muted-foreground rounded-full px-2 text-xs leading-5 font-medium tabular-nums">
            {waiting.length}
          </span>
        </div>
        {tabs.length > 2 ? (
          // Four tabs and their counts do not fit a phone, so the row scrolls sideways there.
          <div className="-mx-4 overflow-x-auto overscroll-x-contain px-4 sm:-mx-5 sm:px-5">
            <SegmentedControl
              size="sm"
              aria-label="Show"
              value={filter}
              onValueChange={(next) => setFilter(next as InboxKind | "all")}
              options={tabs}
            />
          </div>
        ) : null}
      </header>

      {shown.length ? (
        <ul role="list" className="border-t">
          <AnimatePresence initial={false}>
            {shown.map((item) => {
              const failed = outcomes[item.id] === "failed"
              const answer = answering === item.id
              const actions =
                item.kind === "approval"
                  ? [onApprove, onDeny].some(Boolean)
                  : item.kind === "question"
                    ? Boolean(onAnswer)
                    : item.kind === "failure"
                      ? [onRetry, onDismiss].some(Boolean)
                      : Boolean(onDismiss)

              return (
                <motion.li
                  key={item.id}
                  data-row={item.id}
                  data-kind={item.kind}
                  className="overflow-clip [overflow-clip-margin:2px] not-first:border-t"
                  exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={reduce ? { duration: 0.15 } : SPRING}
                >
                  <div
                    ref={(element) => {
                      // Without onOpen the row itself is the keyboard stop, since nothing in it is one.
                      if (onOpen) return
                      stops.current.set(item.id, element)
                      return () => {
                        stops.current.delete(item.id)
                      }
                    }}
                    tabIndex={onOpen ? undefined : -1}
                    className={cn(
                      "flex gap-3 px-4 py-3.5 outline-none sm:px-5",
                      !onOpen && focusRing
                    )}
                  >
                    <Mark kind={item.kind} />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-baseline justify-between gap-3">
                        {onOpen ? (
                          <button
                            ref={(element) => {
                              stops.current.set(item.id, element)
                              return () => {
                                stops.current.delete(item.id)
                              }
                            }}
                            type="button"
                            onClick={() => onOpen(item.id)}
                            className={cn(
                              "-mx-1 -my-0.5 min-w-0 rounded-md px-1 py-0.5 text-start text-sm font-medium text-pretty hover:underline",
                              focusRing
                            )}
                          >
                            <span className="sr-only">{KIND_WORDS[item.kind]}: </span>
                            {item.title}
                          </button>
                        ) : (
                          <p className="min-w-0 text-sm font-medium text-pretty">
                            <span className="sr-only">{KIND_WORDS[item.kind]}: </span>
                            {item.title}
                          </p>
                        )}
                        <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                          {item.time}
                        </span>
                      </div>

                      <p className="text-muted-foreground flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span className="min-w-0 break-words">{item.agent}</span>
                        {failed ? (
                          <StatusBadge tone="danger" size="sm">
                            Not saved
                          </StatusBadge>
                        ) : item.urgency === "high" ? (
                          <StatusBadge tone="warning" size="sm">
                            Urgent
                          </StatusBadge>
                        ) : null}
                      </p>

                      {item.summary ? (
                        <p className="text-muted-foreground text-sm text-pretty [overflow-wrap:anywhere]">
                          {item.summary}
                        </p>
                      ) : null}

                      {actions ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {item.kind === "approval" ? (
                            <>
                              {onApprove ? (
                                <button
                                  type="button"
                                  aria-keyshortcuts={hotkeys ? "A" : undefined}
                                  onClick={({ timeStamp }) => approve(item, timeStamp)}
                                  // Held down, Enter would go on to approve the next one.
                                  onKeyDown={(event) => {
                                    if (event.repeat) event.preventDefault()
                                  }}
                                  className={cn(
                                    button,
                                    "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary dark:bg-primary dark:hover:bg-primary border-transparent hover:opacity-90"
                                  )}
                                >
                                  Approve<span className="sr-only"> {item.title}</span>
                                </button>
                              ) : null}
                              {onDeny ? (
                                <button
                                  type="button"
                                  onClick={({ timeStamp }) =>
                                    settle(item, "Denied", () => onDeny(item.id), timeStamp)
                                  }
                                  className={button}
                                >
                                  Deny<span className="sr-only"> {item.title}</span>
                                </button>
                              ) : null}
                            </>
                          ) : null}

                          {item.kind === "question" && onAnswer ? (
                            <button
                              type="button"
                              aria-expanded={answer}
                              aria-controls={`${id}-${item.id}-answer`}
                              onClick={() => setAnswering(answer ? "" : item.id)}
                              className={button}
                            >
                              Answer<span className="sr-only"> {item.title}</span>
                            </button>
                          ) : null}

                          {item.kind === "failure" && onRetry ? (
                            <button
                              type="button"
                              onClick={({ timeStamp }) =>
                                settle(item, "Trying again", () => onRetry(item.id), timeStamp)
                              }
                              className={button}
                            >
                              <svg
                                viewBox="0 0 16 16"
                                fill="none"
                                aria-hidden
                                className="text-muted-foreground size-3.5"
                              >
                                <path
                                  d="M2 8a6 6 0 1 0 1.76-4.24L2 5.33M2 2v3.33h3.33"
                                  stroke="currentColor"
                                  strokeWidth={1.5}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              Retry<span className="sr-only"> {item.title}</span>
                            </button>
                          ) : null}

                          {onDismiss && item.kind !== "approval" && item.kind !== "question" ? (
                            <button
                              type="button"
                              onClick={({ timeStamp }) =>
                                settle(item, "Dismissed", () => onDismiss(item.id), timeStamp)
                              }
                              className={cn(
                                button,
                                "border-transparent bg-transparent shadow-none dark:bg-transparent dark:hover:bg-muted"
                              )}
                            >
                              Dismiss<span className="sr-only"> {item.title}</span>
                            </button>
                          ) : null}
                        </div>
                      ) : null}

                      {item.kind === "question" && onAnswer ? (
                        <motion.div
                          id={`${id}-${item.id}-answer`}
                          inert={!answer}
                          initial={false}
                          animate={
                            answer ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }
                          }
                          transition={
                            reduce
                              ? { duration: 0 }
                              : {
                                  height: { duration: 0.35, ease: EASE },
                                  opacity: { duration: 0.2, ease: EASE, delay: answer ? 0.05 : 0 },
                                }
                          }
                          className="overflow-hidden"
                        >
                          <AnswerForm
                            open={answer}
                            label={`Answer ${item.agent}: ${item.title}`}
                            onSubmit={(text, time) =>
                              settle(item, "Answered", () => onAnswer(item.id, text), time)
                            }
                            onCancel={() => {
                              setAnswering("")
                              stops.current.get(item.id)?.focus()
                            }}
                          />
                        </motion.div>
                      ) : null}
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      ) : (
        <motion.div
          ref={emptyRef}
          tabIndex={-1}
          className="flex flex-col gap-1 border-t px-4 py-10 text-center outline-none sm:px-5"
          initial={startedEmpty ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reduce ? { duration: 0.2, y: { duration: 0 } } : { duration: 0.5, ease: EASE }
          }
        >
          {empty ?? (
            <>
              <p className="font-semibold tracking-tight">Nothing is waiting</p>
              <p className="text-muted-foreground text-sm">
                What your agents need you for shows up here.
              </p>
            </>
          )}
        </motion.div>
      )}

      {hotkeys && shown.length ? (
        <p className="text-muted-foreground flex flex-wrap items-center gap-x-1.5 gap-y-1 border-t px-4 py-3 text-xs sm:px-5 pointer-coarse:hidden">
          <Kbd keys="j" /> <Kbd keys="k" /> to move
          {onOpen ? (
            <>
              , <Kbd keys="enter" /> to open
            </>
          ) : null}
          {onApprove ? (
            <>
              , <Kbd keys="a" /> to approve
            </>
          ) : null}
        </p>
      ) : null}

      <p role="status" className="sr-only">
        {said}
      </p>
    </section>
  )
}
