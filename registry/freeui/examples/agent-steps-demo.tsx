"use client"

import * as React from "react"

import { AgentSteps, type AgentStep } from "@/registry/freeui/blocks/agent-steps"

// A scripted run. In an app, the steps come from your agent's events as it works.
type Plan = {
  id: string
  title: string
  /** Milliseconds the step runs. */
  ms: number
  detail?: string
  output?: string
  /** The first attempt in each run fails with this. Retry succeeds. */
  failure?: string
}

const PLAN: Plan[] = [
  {
    id: "brief",
    title: "Read the brief",
    ms: 1600,
    detail: "Lena's brief for Kite 3.2: launch the week of March 9 and lead with the shared timeline.",
  },
  {
    id: "calendar",
    title: "Check the calendar",
    ms: 2200,
    detail: "Everyone is in that week, except Mateo on Wednesday afternoon and Lena on Friday.",
    output: "Mon 9   all in\nTue 10  all in\nWed 11  Mateo out after 14:00\nThu 12  all in\nFri 13  Lena out",
    failure: "The calendar didn't respond in time.",
  },
  {
    id: "timeline",
    title: "Draft the timeline",
    ms: 2600,
    detail: "Four milestones, with the public launch on Thursday morning.",
    output: "Mon 9   Beta opens to the waitlist\nTue 10  Press brief\nThu 12  Public launch at 9:00\nThu 12  Announcement email",
  },
  {
    id: "announcement",
    title: "Draft the announcement",
    ms: 3000,
    detail: "An email for customers and a post for the changelog.",
    output:
      "Subject: Plan your next launch on one timeline\n\nKite 3.2 puts every task, owner and date for a launch\nin one place, so the whole team sees what ships when.",
  },
  {
    id: "notify",
    title: "Notify the team",
    ms: 1400,
    detail: "Shared the plan with Lena, Mateo and Hana in #launch.",
  },
]

type Run = {
  /** The step that is running, or that failed and waits for Retry. PLAN.length once all are done. */
  at: number
  failed: boolean
  /** Whether the failing step has failed once already in this run. */
  retried: boolean
  /** How long each finished attempt took, by step id. */
  took: Record<string, string>
  /** Milliseconds before the running step ends, in place of its own. */
  hold?: number
}

// The page opens mid-run and holds there for a while, so its first screen is the same on every load.
const OPENING: Run = { at: 1, failed: false, retried: false, took: { brief: "1.6s" }, hold: 7000 }
const START: Run = { at: 0, failed: false, retried: false, took: {} }

function stepsOf(run: Run): AgentStep[] {
  return PLAN.map(({ id, title, detail, output, failure }, index) => {
    if (index < run.at) return { id, title, status: "done", detail, output, duration: run.took[id] }
    if (index > run.at) return { id, title, status: "pending" }
    if (run.failed) return { id, title, status: "failed", detail: failure, duration: run.took[id] }
    return { id, title, status: "running" }
  })
}

export default function AgentStepsDemo() {
  const [run, setRun] = React.useState(OPENING)
  const steps = React.useMemo(() => stepsOf(run), [run])

  React.useEffect(() => {
    const step = PLAN[run.at]
    if (!step || run.failed) return
    const started = performance.now()
    const timer = window.setTimeout(() => {
      const took = { ...run.took, [step.id]: `${((performance.now() - started) / 1000).toFixed(1)}s` }
      setRun(
        step.failure && !run.retried
          ? { ...run, failed: true, took, hold: undefined }
          : { ...run, at: run.at + 1, took, hold: undefined }
      )
    }, run.hold ?? step.ms)
    return () => window.clearTimeout(timer)
  }, [run])

  function retry(id: string) {
    if (PLAN[run.at]?.id === id && run.failed) setRun({ ...run, failed: false, retried: true })
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-end gap-4 px-4 py-16 sm:py-24">
      <AgentSteps
        steps={steps}
        title={run.at >= PLAN.length ? "Launch plan ready" : "Planning the March launch"}
        onRetry={retry}
      />
      <button
        type="button"
        onClick={() => setRun(START)}
        className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-background px-3 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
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
        Replay
      </button>
    </div>
  )
}
