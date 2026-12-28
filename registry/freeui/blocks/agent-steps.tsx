"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { TextShimmer } from "@/registry/freeui/ui/text-shimmer"

export type AgentStepStatus = "pending" | "running" | "done" | "failed"

export type AgentStep = {
  id: string
  title: string
  status: AgentStepStatus
  /** What the step found or did. On a failed step, why it failed. */
  detail?: string
  /** How long the step took, as people read it, such as "2.4s". */
  duration?: string
  /** What the step produced, shown in a monospace block. */
  output?: string
}

export interface AgentStepsProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** Every step of the task, in order. Pass a new array as the agent moves on. */
  steps: AgentStep[]
  /** Heading at the top, which also names the section and the progress bar. */
  title?: string
  /** Offered as a Retry button on a failed step. */
  onRetry?: (id: string) => void
}

const EASE = [0.22, 1, 0.36, 1] as const

// Read before each title, since the marks only draw the status.
const STATUS: Record<AgentStepStatus, string> = {
  pending: "Pending",
  running: "Running",
  done: "Done",
  failed: "Failed",
}

function announcementFor(step: AgentStep) {
  return step.status === "failed" && step.detail
    ? `Failed: ${step.title}. ${step.detail}`
    : `${STATUS[step.status]}: ${step.title}`
}

function Mark({ status, reduce }: { status: AgentStepStatus; reduce: boolean }) {
  const pop = reduce ? { duration: 0 } : { duration: 0.4, ease: EASE }

  return (
    <span aria-hidden className="grid size-5 shrink-0 place-items-center *:col-start-1 *:row-start-1">
      {/* A step that finishes while the block is on screen pops its mark in and draws the check.
          Marks already there when the block mounts are shown at rest. */}
      <AnimatePresence initial={false}>
        {status === "done" ? (
          <motion.svg
            key="done"
            viewBox="0 0 20 20"
            className="size-5 text-primary"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={pop}
          >
            <circle cx="10" cy="10" r="9" fill="currentColor" />
            <motion.path
              d="m6.25 10.25 2.5 2.5 5-5.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary-foreground"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE, delay: 0.1 }}
            />
          </motion.svg>
        ) : status === "failed" ? (
          <motion.svg
            key="failed"
            viewBox="0 0 20 20"
            className="size-5 text-destructive"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={pop}
          >
            <circle cx="10" cy="10" r="9" fill="currentColor" />
            <path
              d="m7.25 7.25 5.5 5.5m0-5.5-5.5 5.5"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              className="text-white"
            />
          </motion.svg>
        ) : null}
      </AnimatePresence>
      {status === "running" ? (
        // A turning arc. With reduced motion it holds still as a ring around a dot.
        <svg viewBox="0 0 20 20" fill="none" className="size-5 animate-spin text-primary motion-reduce:animate-none">
          <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth={2} className="opacity-20 motion-reduce:opacity-100" />
          <path d="M18 10a8 8 0 0 0-8-8" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="motion-reduce:hidden" />
          <circle cx="10" cy="10" r="3.5" fill="currentColor" className="hidden motion-reduce:block" />
        </svg>
      ) : null}
      {status === "pending" ? (
        <svg viewBox="0 0 20 20" fill="none" className="size-5 text-muted-foreground/50">
          <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth={1.5} />
        </svg>
      ) : null}
    </span>
  )
}

function Step({
  step,
  last,
  reduce,
  onRetry,
}: {
  step: AgentStep
  last: boolean
  reduce: boolean
  onRetry?: (id: string) => void
}) {
  const { id, title, status, detail, duration, output } = step
  const failed = status === "failed"
  // A failed step shows its detail in the open, so only its output waits behind the disclosure.
  const hiddenDetail = failed ? undefined : detail
  const expandable = Boolean(hiddenDetail || output)
  const [open, setOpen] = React.useState(false)
  // Close when the content goes away, such as a step that is reset, so it does not reopen by itself later.
  if (open && !expandable) setOpen(false)
  const panelId = React.useId()
  const row = React.useRef<HTMLLIElement>(null)
  const retried = React.useRef(false)

  // Retry leaves with the failure. Keep focus on the step rather than dropping it to the page.
  React.useEffect(() => {
    if (failed || !retried.current) return
    retried.current = false
    if (document.activeElement === document.body) row.current?.focus()
  }, [failed])

  const label =
    status === "running" ? (
      <TextShimmer className="font-medium motion-reduce:text-foreground">{title}</TextShimmer>
    ) : (
      <span className={cn(status === "pending" && "text-muted-foreground")}>{title}</span>
    )

  return (
    <li ref={row} tabIndex={-1} data-status={status} className={cn("relative flex gap-3 outline-none", !last && "pb-5")}>
      {!last ? (
        // The line to the next step fills in once this one is done.
        <span aria-hidden className="absolute start-[9.5px] top-6 bottom-1 w-px overflow-hidden bg-border">
          <span
            className={cn(
              "absolute inset-0 origin-top bg-primary/60 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              status === "done" ? "scale-y-100" : "scale-y-0"
            )}
          />
        </span>
      ) : null}
      <Mark status={status} reduce={reduce} />
      <div className="min-w-0 flex-1 text-sm leading-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0">
            <span className="sr-only">{STATUS[status]}: </span>
            {expandable ? (
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen(!open)}
                className="group/toggle -mx-1 -my-0.5 flex min-w-0 items-start gap-1 rounded-md px-1 py-0.5 text-start outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span className="min-w-0">{label}</span>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden
                  className={cn(
                    "mt-0.5 size-4 shrink-0 text-muted-foreground transition-[rotate,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/toggle:text-foreground motion-reduce:transition-none",
                    open && "rotate-90"
                  )}
                >
                  <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ) : (
              label
            )}
          </div>
          {duration ? <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">{duration}</span> : null}
        </div>

        {failed && (detail || onRetry) ? (
          <div className="mt-1 flex flex-col items-start gap-2.5">
            {detail ? <p className="text-pretty text-muted-foreground">{detail}</p> : null}
            {onRetry ? (
              <button
                type="button"
                onClick={() => {
                  retried.current = true
                  onRetry(id)
                }}
                className="inline-flex h-7 items-center gap-1.5 rounded-full border bg-background px-3 text-xs font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 text-muted-foreground">
                  <path
                    d="M2 8a6 6 0 1 0 1.76-4.24L2 5.33M2 2v3.33h3.33"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Retry<span className="sr-only"> {title}</span>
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
            <div className="flex flex-col gap-2 pt-2">
              {hiddenDetail ? <p className="text-pretty text-muted-foreground">{hiddenDetail}</p> : null}
              {output ? (
                <pre className="rounded-lg border bg-muted/50 px-3 py-2.5 font-mono text-xs leading-5 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  <code>{output}</code>
                </pre>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </div>
    </li>
  )
}

/**
 * The live view of an AI agent working through a task: a progress bar, then each step on a
 * timeline with a spinner while it runs, a check drawn when it is done and its output behind a
 * disclosure. A failed step says why and offers Retry. Screen readers hear each step that
 * finishes or fails, never the running ones.
 */
export function AgentSteps({ steps, title = "Working on it", onRetry, className, ...props }: AgentStepsProps) {
  const reduce = useReducedMotion() ?? false
  const headingId = React.useId()
  const done = steps.filter((step) => step.status === "done").length
  const total = steps.length

  // Announce steps that changed to done or failed. What is already on screen when the block
  // mounts is not news. Each message gets a new node, so the same text twice is read twice.
  const [news, setNews] = React.useState<{ key: number; text: string } | null>(null)
  const seen = React.useRef<Map<string, AgentStepStatus> | null>(null)
  React.useEffect(() => {
    const before = seen.current
    seen.current = new Map(steps.map((step) => [step.id, step.status]))
    if (!before) return
    const finished = steps.filter(
      (step) =>
        (step.status === "done" || step.status === "failed") &&
        before.has(step.id) &&
        before.get(step.id) !== step.status
    )
    if (finished.length) {
      setNews((last) => ({ key: (last?.key ?? 0) + 1, text: finished.map(announcementFor).join(". ") }))
    }
  }, [steps])

  return (
    <section
      data-slot="agent-steps"
      aria-labelledby={headingId}
      className={cn("w-full rounded-2xl border bg-card text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30", className)}
      {...props}
    >
      <header className="px-5 pt-5 pb-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id={headingId} className="font-semibold tracking-tight text-pretty">
            {title}
          </h2>
          <p className="shrink-0 text-sm text-muted-foreground tabular-nums">
            {done} of {total} {total === 1 ? "step" : "steps"}
          </p>
        </div>
        <div
          role="progressbar"
          aria-labelledby={headingId}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-valuetext={`${done} of ${total} ${total === 1 ? "step" : "steps"} done`}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
      </header>

      <ol className="border-t px-5 py-5">
        {steps.map((step, index) => (
          <Step key={step.id} step={step} last={index === total - 1} reduce={reduce} onRetry={onRetry} />
        ))}
      </ol>

      <p role="status" className="sr-only">
        {news ? <span key={news.key}>{news.text}</span> : null}
      </p>
    </section>
  )
}
