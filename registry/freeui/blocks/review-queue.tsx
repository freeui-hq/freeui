"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedPopover } from "@/registry/freeui/ui/animated-popover"
import { CitationEditor, type CitedSentence, type CitedSource } from "@/registry/freeui/ui/citation-editor"
import { Kbd, useHotkeys } from "@/registry/freeui/ui/hotkeys"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { SplitView } from "@/registry/freeui/ui/split-view"
import { StatusBadge } from "@/registry/freeui/ui/status-badge"
import { TextDiff } from "@/registry/freeui/ui/text-diff"

export type ReviewItem = {
  id: string
  title: string
  /** Where it will go, such as "Blog". */
  channel?: string
  author?: { name: string; image?: string }
  /** When it came in, written for people, such as "2h ago". */
  time?: string
  /** The draft. A sentence with an issue keeps it from being approved. */
  sentences: CitedSentence[]
  sources?: CitedSource[]
  /** Its text when it was last sent back. Adds a view of what has changed since. */
  before?: string
}

export interface ReviewQueueProps extends Omit<React.ComponentProps<"section">, "children" | "title"> {
  /** The heading over the list. */
  title?: string
  /** What is waiting, first things first. Take one out once it is approved or sent back. */
  items: ReviewItem[]
  /** Called when one is approved, which is gone at once. A promise that rejects brings it back. */
  onApprove: (id: string) => void | Promise<unknown>
  /** Called when one is sent back, with the reason. A promise that rejects brings it back, too. */
  onReturn: (id: string, reason: string) => void | Promise<unknown>
  /** Lets the drafts be edited in place. */
  onSentencesChange?: (id: string, sentences: CitedSentence[]) => void
  /** The id of the one to begin with. The first, if left out. */
  defaultCurrent?: string
  /** Called with the id of the one that is opened, such as to keep it in the address. */
  onCurrentChange?: (id: string) => void
  /** Whether J, K, A and R work. */
  hotkeys?: boolean
  /** Shown once nothing is waiting. */
  empty?: React.ReactNode
}

type Decision = "approve" | "return"

/** What was decided about something is being saved, or could not be. */
type Outcome = "gone" | "failed"

const EASE = [0.22, 1, 0.36, 1] as const
const SPRING = { type: "spring", stiffness: 400, damping: 36 } as const
/** A second press this soon after the first, in ms, was not meant for the next draft. */
const SOON = 400

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
const button = cn(
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium shadow-xs transition-[background-color,opacity] pointer-coarse:h-11",
  focusRing
)
const iconButton = cn(
  "grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-40",
  focusRing
)

const textOf = (sentences: CitedSentence[]) =>
  sentences.map(({ text, paragraph }, index) => (index === 0 ? "" : paragraph ? "\n\n" : " ") + text).join("")

const issuesIn = ({ sentences }: ReviewItem) => sentences.filter(({ issue }) => issue).length

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase()

function Arrow({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
      <path d={d} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** A key drawn on a button, where there is a keyboard to press it on. */
function Hint({ keys }: { keys: string }) {
  return <Kbd keys={keys} aria-hidden className="pointer-coarse:hidden" />
}

interface RowProps {
  item: ReviewItem
  isCurrent: boolean
  /** What was decided about it could not be saved. */
  failed: boolean
  onChoose: () => void
}

/** One of the drafts in the list. */
function Row({ item, isCurrent, failed, onChoose }: RowProps) {
  const issues = issuesIn(item)
  const about = [item.author?.name, item.channel].filter(Boolean).join(", ")
  return (
    <button
      type="button"
      aria-current={isCurrent || undefined}
      onClick={onChoose}
      className={cn(
        "flex w-full flex-col gap-1 rounded-xl px-3 py-2.5 text-start transition-colors",
        // Which one is open shows only where it is beside the list.
        isCurrent ? "@2xl/split:bg-accent @2xl/split:text-accent-foreground" : "hover:bg-muted/70",
        focusRing,
        // The list cuts off what is past its edges.
        "focus-visible:ring-inset"
      )}
    >
      <span className="flex items-baseline gap-3">
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.title}</span>
        <span className="shrink-0 text-xs text-muted-foreground">{item.time}</span>
      </span>
      <span className="flex min-h-5 items-center gap-3 text-xs text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">{about}</span>
        {failed ? (
          <StatusBadge tone="danger" size="sm">
            Not saved
          </StatusBadge>
        ) : issues ? (
          <StatusBadge tone="warning" size="sm">
            {`${issues} to fix`}
          </StatusBadge>
        ) : null}
      </span>
    </button>
  )
}

/** The reason that a draft is sent back for, in a panel over its button. */
function ReasonForm({ onSubmit }: { onSubmit: (reason: string, time: number) => void }) {
  const id = React.useId()
  const [reason, setReason] = React.useState("")

  function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (reason.trim()) onSubmit(reason.trim(), event.timeStamp)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2.5">
      <label htmlFor={id} className="font-medium">
        What should change?
      </label>
      <textarea
        id={id}
        value={reason}
        rows={3}
        placeholder="The second paragraph needs a source"
        onChange={(event) => setReason(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) submit(event)
        }}
        className={cn(
          "w-full resize-none rounded-lg border bg-background px-3 py-2 text-base placeholder:text-muted-foreground sm:text-sm",
          "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        )}
      />
      <button
        type="submit"
        disabled={!reason.trim()}
        className={cn(button, "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:opacity-90 disabled:opacity-50")}
      >
        Send it back
        <Hint keys="mod+enter" />
      </button>
    </form>
  )
}

/**
 * What waits for approval, one thing after another: the list on one side and the draft on the
 * other, sentence by sentence with its sources, and what has changed since it was last sent back.
 * Approve it or send it back, and the next one takes its place. It can all be done by keyboard.
 */
export function ReviewQueue({
  title = "Waiting for approval",
  items,
  onApprove,
  onReturn,
  onSentencesChange,
  defaultCurrent,
  onCurrentChange,
  hotkeys = true,
  empty,
  className,
  ref,
  ...props
}: ReviewQueueProps) {
  const id = React.useId()
  const reduce = useReducedMotion()
  const sectionRef = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(ref, () => sectionRef.current!)
  const emptyRef = React.useRef<HTMLDivElement>(null)

  // What has been decided goes at once, and comes back if the app could not save it. It is
  // forgotten once the app has taken it out, as it may come in for approval again.
  const [outcomes, setOutcomes] = React.useState<Record<string, Outcome>>({})
  const known = Object.entries(outcomes).filter(([which]) => items.some((item) => item.id === which))
  if (known.length < Object.keys(outcomes).length) setOutcomes(Object.fromEntries(known))
  const waiting = items.filter((item) => outcomes[item.id] !== "gone")

  // Which one is open. When it goes, the one that takes its place in the list is.
  const [chosen, setChosen] = React.useState({ id: defaultCurrent ?? waiting[0]?.id, place: 0 })
  const found = waiting.findIndex((item) => item.id === chosen.id)
  const place = found === -1 ? Math.min(chosen.place, waiting.length - 1) : found
  const item = waiting[place]
  if (item && (item.id !== chosen.id || place !== chosen.place)) setChosen({ id: item.id, place })

  // On a phone, whether the draft shows rather than the list.
  const [isOpen, setIsOpen] = React.useState(false)
  const [view, setView] = React.useState({ id: "", name: "draft" })
  const [isReturning, setIsReturning] = React.useState(false)
  // The draft that could not be approved, for what is left to fix in it.
  const [refused, setRefused] = React.useState("")
  const [said, setSaid] = React.useState("")
  const [startedEmpty] = React.useState(items.length === 0)
  const last = React.useRef(-Infinity)

  const issues = item ? issuesIn(item) : 0
  const toFix = issues === 1 ? "One sentence has to be fixed first." : `${issues} sentences have to be fixed first.`
  const trouble = !item
    ? ""
    : refused === item.id && issues
      ? toFix
      : outcomes[item.id] === "failed"
        ? "That did not go through. Try again."
        : ""
  const isShowingChanges = item?.before !== undefined && view.id === item.id && view.name === "changes"

  function choose(next: ReviewItem | undefined) {
    if (!next) return
    setChosen({ id: next.id, place: waiting.indexOf(next) })
    setIsReturning(false)
    if (next !== item) onCurrentChange?.(next.id)
  }

  function decide(decision: Decision, time: number, reason = "") {
    if (!item || time - last.current < SOON) return
    if (decision === "approve" && issues) return setRefused(item.id)
    last.current = time
    const next = waiting[place + 1] ?? waiting[place - 1]
    setOutcomes((all) => ({ ...all, [item.id]: "gone" }))
    setIsReturning(false)
    setRefused("")
    if (next) onCurrentChange?.(next.id)
    setSaid(
      `${decision === "approve" ? "Approved" : "Sent back"}: ${item.title}. ${next ? `Next: ${next.title}.` : "Nothing is waiting."}`
    )
    Promise.resolve()
      .then(() => (decision === "approve" ? onApprove(item.id) : onReturn(item.id, reason)))
      .catch(() => {
        setOutcomes((all) => ({ ...all, [item.id]: "failed" }))
        setSaid(`Not saved: ${item.title}.`)
      })
  }

  useHotkeys(
    {
      j: () => choose(waiting[place + 1]),
      k: () => choose(waiting[place - 1]),
      a: ({ timeStamp }) => decide("approve", timeStamp),
      r: () => setIsReturning(true),
    },
    // Also in a dialog, where they are for what is in it.
    { enabled: hotkeys && waiting.length > 0, repeat: ["j", "k"], within: sectionRef }
  )

  // The button that was pressed goes with the last draft, and focus with it.
  const isEmpty = waiting.length === 0
  const wasEmpty = React.useRef(isEmpty)
  React.useEffect(() => {
    if (isEmpty && !wasEmpty.current && document.activeElement === document.body) emptyRef.current?.focus()
    wasEmpty.current = isEmpty
  }, [isEmpty])

  return (
    <section
      ref={sectionRef}
      data-slot="review-queue"
      aria-labelledby={`${id}-title`}
      className={cn(
        "relative flex h-176 max-h-dvh w-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      {item ? (
        <SplitView
          className="min-h-0 flex-1 bg-card"
          open={isOpen}
          onOpenChange={setIsOpen}
          defaultSize={320}
          listLabel={title}
          detailLabel="Draft"
          list={
            <div className="flex h-full min-h-0 flex-col">
              <div className="flex h-17 shrink-0 items-center gap-2 px-5 @max-2xl/split:border-b @4xl/split:border-b">
                <h2 id={`${id}-title`} className="text-sm font-medium">
                  {title}
                </h2>
                <span className="rounded-full bg-muted px-2 text-xs leading-5 font-medium text-muted-foreground tabular-nums">
                  {waiting.length}
                </span>
              </div>
              <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
                <AnimatePresence initial={false}>
                  {waiting.map((each) => (
                    <motion.li
                      key={each.id}
                      className="overflow-clip [overflow-clip-margin:4px] pb-0.5"
                      exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={reduce ? { duration: 0.15 } : SPRING}
                    >
                      <Row
                        item={each}
                        isCurrent={each.id === item.id}
                        failed={outcomes[each.id] === "failed"}
                        onChoose={() => {
                          choose(each)
                          setIsOpen(true)
                        }}
                      />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              {hotkeys ? (
                <p className="box-content flex h-9 shrink-0 items-center gap-1.5 border-t px-5 py-3 text-xs text-muted-foreground pointer-coarse:hidden">
                  <Kbd keys="j" /> <Kbd keys="k" /> to move between them
                </p>
              ) : null}
            </div>
          }
          detail={
            <div className="@container flex h-full min-h-0 flex-col">
              <header className="flex min-h-17 flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b px-5 py-2.5">
                <div className="min-w-0 flex-1 basis-56">
                  <h3 className="font-semibold tracking-tight text-balance">{item.title}</h3>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {item.author ? (
                      <span className="flex items-center gap-1.5">
                        <span
                          aria-hidden
                          className="relative grid size-5 place-items-center overflow-hidden rounded-full bg-muted text-[0.5625rem] font-semibold"
                        >
                          {initials(item.author.name)}
                          {item.author.image ? (
                            <span
                              className="absolute inset-0 bg-cover bg-center"
                              style={{ backgroundImage: `url("${item.author.image}")` }}
                            />
                          ) : null}
                        </span>
                        {item.author.name}
                      </span>
                    ) : null}
                    {item.channel ? <span>{item.channel}</span> : null}
                    {item.time ? <span>{item.time}</span> : null}
                  </p>
                </div>
                {item.before === undefined ? null : (
                  <SegmentedControl
                    size="sm"
                    aria-label="Show"
                    value={isShowingChanges ? "changes" : "draft"}
                    onValueChange={(name) => setView({ id: item.id, name })}
                    options={[
                      { value: "draft", label: "Draft" },
                      { value: "changes", label: "Changes" },
                    ]}
                  />
                )}
              </header>

              <AnimatePresence initial={false}>
                <motion.div
                  key={`${item.id}${isShowingChanges}`}
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduce ? { duration: 0.2, y: { duration: 0 } } : { duration: 0.35, ease: EASE }}
                >
                  {isShowingChanges ? (
                    <TextDiff before={item.before ?? ""} after={textOf(item.sentences)} />
                  ) : (
                    <CitationEditor
                      sentences={item.sentences}
                      sources={item.sources ?? []}
                      onSentencesChange={
                        onSentencesChange ? (sentences) => onSentencesChange(item.id, sentences) : undefined
                      }
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              <footer className="flex flex-wrap items-center gap-2 border-t px-5 py-3">
                <div className="me-auto flex min-w-0 items-center gap-0.5 @max-sm:hidden">
                  <button
                    type="button"
                    aria-label="Previous draft"
                    aria-disabled={place === 0 || undefined}
                    onClick={() => choose(waiting[place - 1])}
                    className={cn(iconButton, "-ms-2.5")}
                  >
                    <Arrow d="m4.5 10 3.5-4 3.5 4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next draft"
                    aria-disabled={place === waiting.length - 1 || undefined}
                    onClick={() => choose(waiting[place + 1])}
                    className={iconButton}
                  >
                    <Arrow d="m4.5 6 3.5 4 3.5-4" />
                  </button>
                  {trouble ? null : (
                    <span className="ms-1.5 text-xs text-muted-foreground tabular-nums">
                      {place + 1} of {waiting.length}
                    </span>
                  )}
                </div>
                {/* In place of how many there are, so that nothing moves. */}
                <p
                  role="alert"
                  className="min-w-0 flex-1 text-xs text-pretty text-destructive empty:hidden @max-sm:w-full @max-sm:flex-none @max-sm:text-sm"
                >
                  {trouble}
                </p>
                <AnimatedPopover
                  label="Send it back"
                  side="top"
                  align="end"
                  open={isReturning}
                  onOpenChange={setIsReturning}
                  className="w-80"
                  trigger={
                    <button
                      type="button"
                      aria-keyshortcuts={hotkeys ? "R" : undefined}
                      className={cn(button, "border bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 @max-sm:flex-1")}
                    >
                      Return
                      {hotkeys ? <Hint keys="r" /> : null}
                    </button>
                  }
                >
                  {(close) => (
                    <ReasonForm
                      key={item.id}
                      onSubmit={(reason, time) => {
                        // Focus goes back to the button, which the next draft has as well.
                        close()
                        decide("return", time, reason)
                      }}
                    />
                  )}
                </AnimatedPopover>
                <button
                  type="button"
                  aria-keyshortcuts={hotkeys ? "A" : undefined}
                  // It still says why not when it is pressed, so it is not disabled.
                  aria-disabled={issues > 0 || undefined}
                  aria-describedby={issues ? `${id}-issues` : undefined}
                  onClick={({ timeStamp }) => decide("approve", timeStamp)}
                  // Held down, Enter would go on to approve the rest.
                  onKeyDown={(event) => {
                    if (event.repeat) event.preventDefault()
                  }}
                  className={cn(
                    button,
                    "bg-primary text-primary-foreground not-aria-disabled:hover:opacity-90 @max-sm:flex-1",
                    "aria-disabled:bg-muted aria-disabled:text-muted-foreground aria-disabled:shadow-none"
                  )}
                >
                  Approve
                  {hotkeys ? <Hint keys="a" /> : null}
                </button>
                <p id={`${id}-issues`} className="sr-only">
                  {issues ? toFix : ""}
                </p>
              </footer>
            </div>
          }
        />
      ) : (
        <motion.div
          ref={emptyRef}
          tabIndex={-1}
          className="m-auto flex max-w-xs flex-col gap-1 p-8 text-center outline-none"
          initial={startedEmpty ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? { duration: 0.2, y: { duration: 0 } } : { duration: 0.5, ease: EASE }}
        >
          <h2 id={`${id}-title`} className="sr-only">
            {title}
          </h2>
          {empty ?? (
            <>
              <p className="font-semibold tracking-tight">Nothing is waiting</p>
              <p className="text-sm text-muted-foreground">What comes in for approval shows here.</p>
            </>
          )}
        </motion.div>
      )}
      <p role="status" className="sr-only">
        {said}
      </p>
    </section>
  )
}
