"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { AgentSteps, type AgentStep } from "@/registry/freeui/blocks/agent-steps"
import { ApprovalCard } from "@/registry/freeui/blocks/approval-card"
import { ChatThread, type ChatMessage } from "@/registry/freeui/blocks/chat-thread"
import { PlanEditor, type PlanStep } from "@/registry/freeui/blocks/plan-editor"
import { PromptComposer } from "@/registry/freeui/blocks/prompt-composer"
import { RunTimeline, type RunSpan } from "@/registry/freeui/blocks/run-timeline"
import {
  CONTEXT,
  planFor,
  RUNS,
  SUGGESTIONS,
  workOf,
  type Phase,
  type Run,
} from "@/registry/freeui/templates/agent-console/data"
import { ContextMeter } from "@/registry/freeui/ui/context-meter"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { StatusBadge, type StatusTone } from "@/registry/freeui/ui/status-badge"
import { ToolCall } from "@/registry/freeui/ui/tool-call"
import { UsageMeter } from "@/registry/freeui/ui/usage-meter"

const BUDGET = 5
const WINDOW = 200_000
/** How often a running agent reports back, in milliseconds. */
const TICK = 200

const PHASES: Record<Phase, { word: string; tone: StatusTone }> = {
  planning: { word: "Planning", tone: "info" },
  plan: { word: "Plan ready", tone: "neutral" },
  running: { word: "Running", tone: "info" },
  waiting: { word: "Needs you", tone: "warning" },
  paused: { word: "Paused", tone: "neutral" },
  done: { word: "Done", tone: "success" },
  failed: { word: "Failed", tone: "danger" },
  stopped: { word: "Stopped", tone: "neutral" },
}

type State = { runs: Run[]; open: string | null; made: number }

type Action =
  | { type: "open"; id: string | null }
  | { type: "ask"; text: string }
  | { type: "planned"; id: string }
  | { type: "edit"; id: string; steps: PlanStep[] }
  | { type: "start"; id: string }
  | { type: "tick" }
  | { type: "pause" | "resume" | "stop" | "retry"; id: string }
  | { type: "decide"; id: string; step: string; decision: "approved" | "denied" }
  | { type: "note"; id: string; text: string }
  | { type: "forget"; id: string; item: string }

/** A run that is about to begin the step it is at: finished, held for a person, or running. */
function enter(run: Run): Run {
  const step = run.steps[run.at]
  if (!step) return { ...run, phase: "done" }
  if (step.risk === "high" && !run.decisions[step.id]) return { ...run, phase: "waiting" }
  return { ...run, phase: "running" }
}

function advance(run: Run): Run {
  const step = run.steps[run.at]
  if (run.phase !== "running" || !step) return run
  const { ms, error } = workOf(step)
  if (run.into + TICK < ms) return { ...run, into: run.into + TICK }
  if (error && !run.retried.includes(step.id)) return { ...run, into: ms, phase: "failed" }
  return enter({ ...run, at: run.at + 1, into: 0 })
}

function reducer(state: State, action: Action): State {
  const change = (id: string, next: (run: Run) => Run): State => ({
    ...state,
    runs: state.runs.map((run) => (run.id === id ? next(run) : run)),
  })
  switch (action.type) {
    case "open":
      return { ...state, open: action.id }
    case "ask": {
      const id = `run-${state.made + 1}`
      const run: Run = {
        id,
        title: action.text,
        ask: action.text,
        phase: "planning",
        steps: [],
        at: 0,
        into: 0,
        decisions: {},
        retried: [],
        notes: [],
        context: CONTEXT,
      }
      return { runs: [run, ...state.runs], open: id, made: state.made + 1 }
    }
    case "planned":
      return change(action.id, (run) =>
        run.phase === "planning" ? { ...run, phase: "plan", steps: planFor() } : run
      )
    case "edit":
      return change(action.id, (run) => ({ ...run, steps: action.steps }))
    case "start":
      return change(action.id, (run) => (run.phase === "plan" ? enter(run) : run))
    case "tick":
      return { ...state, runs: state.runs.map(advance) }
    case "pause":
      return change(action.id, (run) =>
        run.phase === "running" ? { ...run, phase: "paused" } : run
      )
    case "resume":
      return change(action.id, (run) =>
        run.phase === "paused" ? { ...run, phase: "running" } : run
      )
    case "stop":
      return change(action.id, (run) => ({ ...run, phase: "stopped" }))
    case "retry":
      return change(action.id, (run) => {
        const step = run.steps[run.at]
        if (run.phase !== "failed" || !step) return run
        return { ...run, phase: "running", into: 0, retried: [...run.retried, step.id] }
      })
    case "decide":
      return change(action.id, (run) => {
        if (run.phase !== "waiting") return run
        const decided = { ...run, decisions: { ...run.decisions, [action.step]: action.decision } }
        return action.decision === "approved" ? enter(decided) : { ...decided, phase: "stopped" }
      })
    case "note":
      return change(action.id, (run) => {
        const n = run.notes.length
        return {
          ...run,
          notes: [
            ...run.notes,
            { id: `${run.id}-note-${n}`, role: "user", content: action.text },
            {
              id: `${run.id}-note-${n + 1}`,
              role: "assistant",
              content: "Noted. I will keep to that in the steps still to come.",
            },
          ],
        }
      })
    case "forget":
      return change(action.id, (run) => ({
        ...run,
        context: run.context.filter((item) => item.id !== action.item),
      }))
  }
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`

function stepsOf(run: Run): AgentStep[] {
  return run.steps.map((step, index) => {
    const { id, title } = step
    const work = workOf(step)
    if (index < run.at) return { id, title, status: "done", duration: seconds(work.ms) }
    if (index > run.at) return { id, title, status: "pending" }
    if (run.decisions[id] === "denied") {
      return { id, title, status: "failed", detail: "You said no, so the run stopped here." }
    }
    if (run.phase === "failed") return { id, title, status: "failed", detail: work.error }
    return { id, title, status: run.phase === "running" ? "running" : "pending" }
  })
}

function spansOf(run: Run): { spans: RunSpan[]; now: number } {
  const spans: RunSpan[] = []
  let clock = 0
  run.steps.forEach((step, index) => {
    const { ms, error } = workOf(step)
    const span = {
      id: step.id,
      label: step.tool ?? step.title,
      kind: step.tool ? ("tool" as const) : ("model" as const),
      start: clock,
      detail: step.title,
    }
    if (index < run.at) {
      clock += ms
      spans.push({ ...span, end: clock, status: "done" })
    } else if (index > run.at) {
      spans.push({ ...span, status: "pending" })
    } else {
      clock += run.into
      if (run.phase === "running") spans.push({ ...span, status: "running" })
      else if (run.phase === "failed") {
        spans.push({ ...span, end: clock, status: "failed", detail: error })
      } else if (run.phase === "waiting") {
        spans.push({ ...span, status: "waiting", detail: "Waiting for your approval." })
      } else if (run.into) spans.push({ ...span, end: clock, status: "pending" })
      else spans.push({ ...span, status: "pending" })
    }
  })
  return { spans, now: clock }
}

/** What the run has spent, by model. */
function usageOf(run: Run) {
  const spent = { "Kite Flash": { cost: 0, tokens: 0 }, "Kite Pro": { cost: 0, tokens: 0 } }
  run.steps.forEach((step, index) => {
    const { ms, cost, tokens, model } = workOf(step)
    const share = index < run.at ? 1 : index === run.at ? Math.min(1, run.into / ms) : 0
    spent[model].cost += cost * share
    spent[model].tokens += Math.round(tokens * share)
  })
  const breakdown = Object.entries(spent)
    .map(([label, each]) => ({ label, ...each }))
    .filter(({ cost }) => cost > 0)
  return {
    breakdown,
    cost: breakdown.reduce((sum, each) => sum + each.cost, 0),
    tokens: breakdown.reduce((sum, each) => sum + each.tokens, 0),
  }
}

const REPLY: Record<Phase, string> = {
  planning: "",
  plan: "Here is what I would do. Change anything you like, then run it.",
  running: "On it. Every step shows up here as I go.",
  waiting: "I am ready for the next step, and it needs your approval first.",
  paused: "Paused. I will pick up where I stopped.",
  done: "All done. Everything I did is below.",
  failed: "One step failed, and I stopped there. You can retry it.",
  stopped: "Stopped. Nothing else will run.",
}

function messagesOf(run: Run): ChatMessage[] {
  const ask: ChatMessage = { id: `${run.id}-ask`, role: "user", content: run.ask }
  if (run.phase === "planning") return [ask]
  return [
    ask,
    { id: `${run.id}-reply`, role: "assistant", content: REPLY[run.phase] },
    ...run.notes,
  ]
}

const ICONS = {
  menu: "M2.5 4.5h11M2.5 8h11M2.5 11.5h11",
  plus: "M8 3v10M3 8h10",
  close: "m4 4 8 8m0-8-8 8",
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 shrink-0">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
const iconButton = cn(
  "text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
  focusRing
)
const pill = cn(
  "bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 inline-flex h-8 shrink-0 items-center rounded-full border px-3 text-sm font-medium shadow-xs transition-colors",
  focusRing
)

function Sidebar({
  runs,
  open,
  onOpen,
  onClose,
}: {
  runs: Run[]
  open: string | null
  onOpen: (id: string | null) => void
  onClose?: () => void
}) {
  return (
    <div className="bg-muted/40 flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <p className="font-semibold tracking-tight">Kite agents</p>
        {onClose ? (
          <button type="button" aria-label="Close menu" onClick={onClose} className={iconButton}>
            <Icon d={ICONS.close} />
          </button>
        ) : null}
      </div>
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => onOpen(null)}
          aria-current={open === null || undefined}
          className={cn(
            "bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 flex h-9 w-full items-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-xs transition-colors",
            focusRing
          )}
        >
          <Icon d={ICONS.plus} />
          New run
        </button>
      </div>
      <nav aria-label="Runs" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <ul className="flex flex-col gap-0.5">
          {runs.map((run) => {
            const { word, tone } = PHASES[run.phase]
            return (
              <li key={run.id}>
                <button
                  type="button"
                  aria-current={run.id === open || undefined}
                  onClick={() => onOpen(run.id)}
                  className={cn(
                    "flex w-full flex-col items-start gap-1.5 rounded-lg px-3 py-2.5 text-start text-sm transition-colors",
                    run.id === open ? "bg-accent text-accent-foreground" : "hover:bg-muted",
                    focusRing
                  )}
                >
                  <span className="w-full truncate font-medium">{run.title}</span>
                  <StatusBadge size="sm" tone={tone} live={run.phase === "running"}>
                    {word}
                  </StatusBadge>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

/** A run's progress, as steps, as the tools it called or on a time axis. */
function Progress({ run, onRetry }: { run: Run; onRetry: () => void }) {
  const [view, setView] = React.useState("steps")
  const { spans, now } = spansOf(run)
  const failed = run.phase === "failed"
  // The calls made so far, and the one that is running, failed or waiting for a yes.
  const called = run.steps.filter(
    (step, index) =>
      step.tool &&
      (index < run.at || (index === run.at && ["running", "failed", "waiting"].includes(run.phase)))
  )
  return (
    <div className="flex flex-col gap-3 pt-1">
      <SegmentedControl
        size="sm"
        aria-label="Show the run as"
        className="self-start"
        value={view}
        onValueChange={setView}
        options={[
          { value: "steps", label: "Steps" },
          { value: "tools", label: "Tools" },
          { value: "timeline", label: "Timeline" },
        ]}
      />
      {view === "steps" ? (
        <AgentSteps title={run.title} steps={stepsOf(run)} onRetry={failed ? onRetry : undefined} />
      ) : view === "timeline" ? (
        <RunTimeline title={run.title} spans={spans} now={now} />
      ) : called.length ? (
        <div className="flex flex-col gap-2">
          {called.map((step) => {
            const work = workOf(step)
            const done = run.steps.indexOf(step) < run.at
            const status = done ? "done" : (run.phase as "running" | "failed" | "waiting")
            return (
              <ToolCall
                key={step.id}
                name={step.tool ?? ""}
                title={step.title}
                status={status}
                duration={done ? seconds(work.ms) : undefined}
                input={work.input}
                output={done ? work.output : undefined}
                error={status === "failed" ? work.error : undefined}
                onRetry={onRetry}
              />
            )
          })}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">No tools called yet.</p>
      )}
    </div>
  )
}

/** Stands in for your server saving a decision. */
const save = () => new Promise((resolve) => window.setTimeout(resolve, 600))

/** What a run needs from a person, what it has spent and what it has in mind. */
function Details({ run, dispatch }: { run: Run; dispatch: React.Dispatch<Action> }) {
  const usage = usageOf(run)
  // The last high-risk step the run reached, decided or not.
  const gate = run.steps
    .slice(0, run.at + 1)
    .findLast(
      (step) =>
        step.risk === "high" &&
        (run.decisions[step.id] || (run.phase === "waiting" && step === run.steps[run.at]))
    )
  const approval = gate ? workOf(gate).approval : undefined
  const decide = async (step: string, decision: "approved" | "denied") => {
    await save()
    dispatch({ type: "decide", id: run.id, step, decision })
  }
  return (
    <div className="flex flex-col gap-4 p-4">
      {gate ? (
        <ApprovalCard
          key={`${run.id}-${gate.id}`}
          title={gate.title}
          agent="Kite agent"
          tool={gate.tool}
          risk="high"
          details={approval?.details}
          reason={approval?.reason}
          preview={approval?.preview}
          status={run.decisions[gate.id] ?? "waiting"}
          onApprove={() => decide(gate.id, "approved")}
          onDeny={() => decide(gate.id, "denied")}
        />
      ) : (
        <p className="text-muted-foreground rounded-2xl border border-dashed px-5 py-4 text-sm">
          Nothing in this run is waiting for you.
        </p>
      )}
      <UsageMeter
        title="Spend"
        period="This run"
        cost={usage.cost}
        budget={BUDGET}
        tokens={usage.tokens}
        breakdown={usage.breakdown.length ? usage.breakdown : undefined}
      />
      <ContextMeter
        title="Context"
        limit={WINDOW}
        items={
          usage.tokens
            ? [
                ...run.context,
                { id: "thread", label: "This run", kind: "messages", tokens: usage.tokens },
              ]
            : run.context
        }
        onRemove={(item) => dispatch({ type: "forget", id: run.id, item })}
      />
    </div>
  )
}

function Empty({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="grid h-full place-items-center overflow-y-auto px-4 py-10">
      <div className="max-w-lg text-center">
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          What should the agent do?
        </h2>
        <p className="text-muted-foreground mt-2 text-pretty">
          It writes a plan first. You can change it, and nothing runs until you say so.
        </p>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((text) => (
            <li key={text}>
              <button type="button" onClick={() => onPick(text)} className={pill}>
                {text}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/**
 * A console for an AI agent: every run in a sidebar, the open one as a thread with its plan, steps,
 * tool calls and timeline, and beside it what needs approval, what was spent and what is in the
 * context. The agent is scripted in data.ts. On a phone the runs open as a sheet, and the thread and
 * the details take turns.
 */
export default function AgentConsolePage() {
  const [state, dispatch] = React.useReducer(reducer, { runs: RUNS, open: "launch", made: 0 })
  const [pane, setPane] = React.useState("run")
  const run = state.runs.find((each) => each.id === state.open)
  const sheetId = React.useId()
  const sheet = React.useRef<HTMLDialogElement>(null)
  const menuButton = React.useRef<HTMLButtonElement>(null)

  // The scripted agent. Yours reports its own progress, over a stream or a socket.
  const running = state.runs.some((each) => each.phase === "running")
  React.useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => dispatch({ type: "tick" }), TICK)
    return () => window.clearInterval(timer)
  }, [running])

  const planning = state.runs.find((each) => each.phase === "planning")?.id
  React.useEffect(() => {
    if (!planning) return
    const timer = window.setTimeout(() => dispatch({ type: "planned", id: planning }), 1600)
    return () => window.clearTimeout(timer)
  }, [planning])

  // Next.js hides a page with Activity, which keeps its DOM. Close the sheet then, or the page
  // shown next is inert under it.
  React.useLayoutEffect(() => {
    const dialog = sheet.current
    return () => dialog?.close()
  }, [])

  function open(id: string | null) {
    sheet.current?.close()
    setPane("run")
    dispatch({ type: "open", id })
  }

  function send(text: string) {
    if (!text.trim()) return
    if (run) dispatch({ type: "note", id: run.id, text })
    else dispatch({ type: "ask", text })
  }

  const stoppable = run && ["running", "waiting", "paused"].includes(run.phase)

  return (
    <div className="bg-background text-foreground flex h-dvh overflow-hidden">
      <div className="hidden w-60 shrink-0 border-e md:block">
        <Sidebar runs={state.runs} open={state.open} onOpen={open} />
      </div>
      <dialog
        ref={sheet}
        id={sheetId}
        aria-label="Runs"
        onClose={() => menuButton.current?.focus()}
        onClick={(event) => event.target === event.currentTarget && sheet.current?.close()}
        className={cn(
          "bg-background text-foreground fixed inset-y-0 left-0 z-50 m-0 h-dvh max-h-none w-72 max-w-[calc(100%-3rem)] overflow-hidden border-0 border-r p-0 shadow-xl backdrop:bg-black/40",
          "transition-[translate,display,overlay] transition-discrete duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] not-open:-translate-x-full motion-reduce:transition-none starting:open:-translate-x-full"
        )}
      >
        <Sidebar
          runs={state.runs}
          open={state.open}
          onOpen={open}
          onClose={() => sheet.current?.close()}
        />
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:px-6">
          <button
            ref={menuButton}
            type="button"
            aria-label="Runs"
            aria-haspopup="dialog"
            aria-controls={sheetId}
            onClick={() => sheet.current?.showModal()}
            className={cn(iconButton, "md:hidden")}
          >
            <Icon d={ICONS.menu} />
          </button>
          <h1 className="min-w-0 truncate text-sm font-medium">{run?.title ?? "New run"}</h1>
          {run ? (
            <StatusBadge
              size="sm"
              tone={PHASES[run.phase].tone}
              live={run.phase === "running"}
              className="max-sm:hidden"
            >
              {PHASES[run.phase].word}
            </StatusBadge>
          ) : null}
          {stoppable ? (
            <div className="ms-auto flex gap-2">
              {run.phase === "waiting" ? null : (
                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: run.phase === "paused" ? "resume" : "pause", id: run.id })
                  }
                  className={pill}
                >
                  {run.phase === "paused" ? "Resume" : "Pause"}
                </button>
              )}
              <button
                type="button"
                onClick={() => dispatch({ type: "stop", id: run.id })}
                className={pill}
              >
                Stop
              </button>
            </div>
          ) : null}
        </header>

        {run ? (
          <div className="border-b px-3 py-2 lg:hidden">
            <SegmentedControl
              size="sm"
              aria-label="Show"
              value={pane}
              onValueChange={setPane}
              options={[
                { value: "run", label: "Run" },
                {
                  value: "details",
                  label: run.phase === "waiting" ? "Needs approval" : "Details",
                },
              ]}
            />
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1">
          <main
            className={cn(
              "flex min-w-0 flex-1 flex-col",
              run && pane === "details" && "max-lg:hidden"
            )}
          >
            <div className="min-h-0 flex-1">
              {run ? (
                <ChatThread
                  key={run.id}
                  assistantName="Kite agent"
                  messages={messagesOf(run)}
                  thinking={run.phase === "planning"}
                  renderUnder={(message) =>
                    message.id !== `${run.id}-reply` ? null : run.phase === "plan" ? (
                      <PlanEditor
                        title="Plan"
                        steps={run.steps}
                        onStepsChange={(steps) => dispatch({ type: "edit", id: run.id, steps })}
                        onRun={() => dispatch({ type: "start", id: run.id })}
                      />
                    ) : (
                      <Progress run={run} onRetry={() => dispatch({ type: "retry", id: run.id })} />
                    )
                  }
                />
              ) : (
                <Empty onPick={send} />
              )}
            </div>
            <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pt-1 pb-4 sm:px-6">
              <PromptComposer
                key={state.open}
                placeholder={run ? "Tell the agent something" : "Describe the task"}
                onSubmit={({ text, files }) => {
                  const attached = files.map((file) => file.name).join(", ")
                  send([text, attached && `Attached: ${attached}`].filter(Boolean).join("\n\n"))
                }}
              />
            </div>
          </main>
          {run ? (
            <aside
              aria-label="Run details"
              className={cn(
                "relative w-full shrink-0 overflow-y-auto lg:w-88 lg:border-s",
                pane === "run" && "max-lg:hidden"
              )}
            >
              <Details run={run} dispatch={dispatch} />
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  )
}
