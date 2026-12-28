"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { CopyButton } from "@/registry/freeui/ui/copy-button"

export type ToolCallStatus = "running" | "waiting" | "done" | "failed"

export interface ToolCallProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children" | "onChange"
> {
  /** What the tool is called, in the agent's own words, such as "calendar.search". */
  name: string
  /** What it did, as people read it: "Checked the team's calendar". */
  title?: string
  status?: ToolCallStatus
  /** How long it took, as given, such as "1.2s". */
  duration?: string
  /** What went in. A string is shown as it is, anything else as JSON. */
  input?: unknown
  /** What came back. A string is shown as it is, anything else as JSON. Left out when children are given. */
  output?: unknown
  /** Why it failed. Shown in the open, not behind the disclosure. */
  error?: string
  /** Adds Retry to a failed call. */
  onRetry?: () => void
  /** Open to begin with, when the app does not keep that itself. */
  defaultOpen?: boolean
  /** Controlled: whether the input and output show. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** A result view of your own, in place of the output: a table, a map, a list of files. */
  children?: React.ReactNode
}

const EASE = [0.22, 1, 0.36, 1] as const

// Read before the name, since the marks only draw the status.
const STATUS: Record<ToolCallStatus, string> = {
  running: "Running",
  waiting: "Waiting for a person",
  done: "Done",
  failed: "Failed",
}

/** What goes in a monospace block: a string as it is, anything else as JSON. */
function textOf(value: unknown) {
  if (value === undefined) return undefined
  if (typeof value === "string") return value
  const json = JSON.stringify(value, null, 2)
  return json === undefined ? String(value) : json
}

function Mark({ status, reduce }: { status: ToolCallStatus; reduce: boolean }) {
  const pop = reduce ? { duration: 0 } : { duration: 0.4, ease: EASE }

  return (
    <span
      aria-hidden
      className="mt-px grid size-4 shrink-0 place-items-center *:col-start-1 *:row-start-1"
    >
      {/* A call that ends while it is on screen pops its mark in. What is already there at mount rests. */}
      <AnimatePresence initial={false}>
        {status === "done" ? (
          <motion.svg
            key="done"
            viewBox="0 0 16 16"
            fill="none"
            className="text-primary size-4"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={pop}
          >
            <circle cx="8" cy="8" r="7" fill="currentColor" />
            <motion.path
              d="m5 8.25 2 2 4-4.5"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary-foreground"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE, delay: 0.1 }}
            />
          </motion.svg>
        ) : status === "failed" ? (
          <motion.svg
            key="failed"
            viewBox="0 0 16 16"
            fill="none"
            className="text-destructive size-4"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={pop}
          >
            <circle cx="8" cy="8" r="7" fill="currentColor" />
            <path
              d="m5.75 5.75 4.5 4.5m0-4.5-4.5 4.5"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              className="text-white"
            />
          </motion.svg>
        ) : null}
      </AnimatePresence>
      {status === "running" ? (
        // A turning arc. With reduced motion it holds still as a ring around a dot.
        <svg
          viewBox="0 0 16 16"
          fill="none"
          className="text-primary size-4 animate-spin motion-reduce:animate-none"
        >
          <circle
            cx="8"
            cy="8"
            r="6.25"
            stroke="currentColor"
            strokeWidth={1.75}
            className="opacity-20 motion-reduce:opacity-100"
          />
          <path
            d="M14.25 8A6.25 6.25 0 0 0 8 1.75"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            className="motion-reduce:hidden"
          />
          <circle
            cx="8"
            cy="8"
            r="2.75"
            fill="currentColor"
            className="hidden motion-reduce:block"
          />
        </svg>
      ) : null}
      {status === "waiting" ? (
        // A clock: it is not the agent that is busy, it is us.
        <svg viewBox="0 0 16 16" fill="none" className="text-muted-foreground size-4">
          <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth={1.5} />
          <path
            d="M8 4.75V8l2.25 1.5"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </span>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={cn(
        "text-muted-foreground group-hover/toggle:text-foreground mt-0.5 size-3.5 shrink-0 transition-[rotate,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        open && "rotate-90"
      )}
    >
      <path
        d="m6 4 4 4-4 4"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** One of Input and Output, with a button that copies it. */
function Block({ label, text }: { label: string; text: string }) {
  const id = React.useId()
  return (
    <div>
      <div className="flex h-7 items-center justify-between gap-2">
        <h4 id={id} className="text-muted-foreground text-xs font-medium">
          {label}
        </h4>
        <CopyButton
          value={text}
          aria-label={`Copy the ${label.toLowerCase()}`}
          className="-me-1.5 size-7"
        />
      </div>
      <pre
        role="group"
        aria-labelledby={id}
        tabIndex={0}
        className="bg-muted/50 focus-visible:ring-ring/50 max-h-64 overflow-auto overscroll-contain rounded-lg border px-3 py-2.5 font-mono text-xs leading-5 [overflow-wrap:anywhere] whitespace-pre-wrap outline-none focus-visible:ring-[3px]"
      >
        <code>{text}</code>
      </pre>
    </div>
  )
}

/** Set while the call is one row of a Tool Call Group, which draws the border around them all. */
const InGroup = React.createContext(false)

/**
 * One tool call in a chat or a log: what the agent ran, how it went and how long it took, with
 * what went in and what came back behind a disclosure. A failed call says why in the open and
 * offers Retry. Screen readers hear a call that ends, never one that is still running.
 */
export function ToolCall({
  name,
  title,
  status = "done",
  duration,
  input,
  output,
  error,
  onRetry,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  className,
  children,
  ...props
}: ToolCallProps) {
  const reduce = useReducedMotion() ?? false
  const inGroup = React.useContext(InGroup)
  const panelId = React.useId()
  const inputText = textOf(input)
  // A result view of the app's own takes the output's place, but children of null do not.
  const outputText = children ? undefined : textOf(output)
  const expandable = Boolean(inputText !== undefined || outputText !== undefined || children)

  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = (openProp ?? internalOpen) && expandable

  function toggle() {
    const next = !open
    if (openProp === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }

  // A call that ends or fails while the page is open is news. What was already there at mount is
  // not. Each message gets a node of its own, so the same words twice are read twice.
  const [news, setNews] = React.useState<{ key: number; text: string } | null>(null)
  const seen = React.useRef<ToolCallStatus | null>(null)
  React.useEffect(() => {
    const before = seen.current
    seen.current = status
    const ended = status === "done" || status === "failed"
    if (ended && before !== null && before !== status) {
      const said =
        status === "failed" ? `Failed: ${title ?? name}. ${error ?? ""}` : `Done: ${title ?? name}`
      setNews((last) => ({ key: (last?.key ?? 0) + 1, text: said.trim() }))
    }
  }, [status, title, name, error])

  const label = (
    <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-start">
      <span className="sr-only">{STATUS[status]}: </span>
      {title ? (
        <>
          <span className="font-medium">{title}</span>
          <span className="text-muted-foreground font-mono text-xs [overflow-wrap:anywhere]">
            {name}
          </span>
        </>
      ) : (
        <span className="font-mono text-xs font-medium [overflow-wrap:anywhere]">{name}</span>
      )}
    </span>
  )

  return (
    <div
      data-slot="tool-call"
      data-status={status}
      className={cn(
        "w-full min-w-0 text-sm leading-5",
        inGroup ? "border-t first:border-t-0" : "bg-card text-card-foreground rounded-xl border",
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-2 px-3 py-2.5">
        {expandable ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={toggle}
            className="group/toggle focus-visible:ring-ring/50 -mx-1.5 -my-1 flex min-w-0 flex-1 items-start gap-2 rounded-lg px-1.5 py-1 outline-none focus-visible:ring-[3px]"
          >
            <Mark status={status} reduce={reduce} />
            {label}
            {duration ? (
              <span className="text-muted-foreground shrink-0 text-xs leading-5 tabular-nums">
                {duration}
              </span>
            ) : null}
            <Chevron open={open} />
          </button>
        ) : (
          <>
            <Mark status={status} reduce={reduce} />
            {label}
            {duration ? (
              <span className="text-muted-foreground shrink-0 text-xs leading-5 tabular-nums">
                {duration}
              </span>
            ) : null}
          </>
        )}
      </div>

      {status === "failed" && (error || onRetry) ? (
        <div className="flex flex-col items-start gap-2.5 px-3 pb-3">
          {error ? <p className="text-muted-foreground text-pretty">{error}</p> : null}
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px]"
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
              Retry<span className="sr-only"> {title ?? name}</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {expandable ? (
        <motion.div
          id={panelId}
          inert={!open}
          initial={false}
          animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
          transition={
            reduce
              ? { duration: 0 }
              : {
                  height: { duration: 0.4, ease: EASE },
                  opacity: { duration: 0.25, ease: EASE, delay: open ? 0.05 : 0 },
                }
          }
          className="overflow-hidden"
        >
          <div className="flex flex-col gap-3 px-3 pb-3">
            {inputText !== undefined ? <Block label="Input" text={inputText} /> : null}
            {outputText !== undefined ? <Block label="Output" text={outputText} /> : null}
            {children}
          </div>
        </motion.div>
      ) : null}

      <p role="status" className="sr-only">
        {news ? <span key={news.key}>{news.text}</span> : null}
      </p>
    </div>
  )
}

export interface ToolCallGroupProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "onChange"
> {
  /** The calls, as Tool Call elements. They lose their own border and sit in this one. */
  children: React.ReactNode
  /** The summary row's words. Counted from the calls, such as "Used 3 tools", if left out. */
  label?: string
  /** How the run of calls is going, which draws the mark on the summary row. */
  status?: ToolCallStatus
  /** Open to begin with, when the app does not keep that itself. */
  defaultOpen?: boolean
  /** Controlled: whether the calls show. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * Several tool calls in a row, as one line that opens: "Used 3 tools". Agents often run a handful
 * of tools to answer one thing, and a chat reads better when they fold away until someone looks.
 */
export function ToolCallGroup({
  children,
  label,
  status = "done",
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  className,
  ...props
}: ToolCallGroupProps) {
  const reduce = useReducedMotion() ?? false
  const panelId = React.useId()
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = openProp ?? internalOpen
  const count = React.Children.toArray(children).length
  const tools = `${count} ${count === 1 ? "tool" : "tools"}`
  const words = label ?? (status === "running" ? `Using ${tools}` : `Used ${tools}`)

  function toggle() {
    const next = !open
    if (openProp === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }

  return (
    <div
      data-slot="tool-call-group"
      data-status={status}
      className={cn(
        "bg-card text-card-foreground w-full min-w-0 rounded-xl border text-sm leading-5",
        className
      )}
      {...props}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className="group/toggle focus-visible:ring-ring/50 flex w-full items-start gap-2 rounded-xl px-3 py-2.5 text-start outline-none focus-visible:ring-[3px]"
      >
        <Mark status={status} reduce={reduce} />
        <span className="min-w-0 flex-1 font-medium">{words}</span>
        <Chevron open={open} />
      </button>
      <motion.div
        id={panelId}
        inert={!open}
        initial={false}
        animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
        transition={
          reduce
            ? { duration: 0 }
            : {
                height: { duration: 0.4, ease: EASE },
                opacity: { duration: 0.25, ease: EASE, delay: open ? 0.05 : 0 },
              }
        }
        className="overflow-hidden"
      >
        <div className="border-t">
          <InGroup value>{children}</InGroup>
        </div>
      </motion.div>
    </div>
  )
}
