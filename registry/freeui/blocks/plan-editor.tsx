"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AsyncButton } from "@/registry/freeui/ui/async-button"
import { ReorderList } from "@/registry/freeui/ui/reorder-list"
import { StatusBadge, type StatusTone } from "@/registry/freeui/ui/status-badge"

/** low reads or can be taken back, medium writes something that can be undone, high sends, pays, deletes or deploys. */
export type PlanRisk = "low" | "medium" | "high"

export type PlanStep = {
  id: string
  /** What the step does, in a line. People edit this one in place. */
  title: string
  /** More about the step, under the title. */
  detail?: string
  /** The tool it will use, such as "calendar.search". */
  tool?: string
  risk?: PlanRisk
}

export interface PlanEditorProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children" | "onChange"
> {
  /** The steps, in order. Controlled: pass onStepsChange with it. */
  steps?: PlanStep[]
  /** The steps to begin with, when the block keeps them itself. */
  defaultSteps?: PlanStep[]
  /** Called with the whole plan after every edit, move, removal or addition. */
  onStepsChange?: (steps: PlanStep[]) => void
  /** Heading over the plan. */
  title?: string
  /** How long the run should take, as people read it, such as "about 4 minutes". */
  estimate?: string
  /** The plan is running: it reads as it is, with nothing to edit. */
  locked?: boolean
  /** Called with the plan when Run is pressed. While its promise is pending the button waits. */
  onRun?: (steps: PlanStep[]) => void | Promise<unknown>
  /** Called when someone asks the agent for another plan. Adds the button. */
  onRegenerate?: () => void | Promise<unknown>
}

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const

const RISK: Record<PlanRisk, { tone: StatusTone; label: string }> = {
  low: { tone: "neutral", label: "Low risk" },
  medium: { tone: "warning", label: "Medium risk" },
  high: { tone: "danger", label: "High risk" },
}

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
const pill = cn(
  "bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium shadow-xs transition-colors pointer-coarse:h-10",
  focusRing
)

function Plus() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="text-muted-foreground size-3.5">
      <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  )
}

interface StepBodyProps {
  step: PlanStep
  /** Counting from 1, as people read it. */
  position: number
  total: number
  locked: boolean
  editing: boolean
  titleRef: (element: HTMLButtonElement | null) => void
  onEdit: () => void
  /** refocus: the edit ended from the keyboard, so focus stays on the step. */
  onCommit: (title: string, refocus: boolean) => void
  onCancel: () => void
  onRemove: () => void
  onMove: (to: number) => void
}

/** One step of the plan: its number, its title to edit, what it uses and how far it goes. */
function StepBody({
  step,
  position,
  total,
  locked,
  editing,
  titleRef,
  onEdit,
  onCommit,
  onCancel,
  onRemove,
  onMove,
}: StepBodyProps) {
  const { title, detail, tool, risk } = step
  const field = React.useRef<HTMLInputElement>(null)
  // The draft starts from the title each time editing begins, so a cancelled edit leaves nothing behind.
  const [draft, setDraft] = React.useState({ editing, text: title })
  if (draft.editing !== editing) setDraft({ editing, text: title })

  React.useEffect(() => {
    if (editing) field.current?.select()
  }, [editing])

  // Alt and an arrow moves the step, from anywhere in the row but a field.
  function handleKeyDown(event: React.KeyboardEvent) {
    if (locked || editing || !event.altKey || event.metaKey || event.ctrlKey) return
    const to = { ArrowUp: position - 2, ArrowDown: position }[event.key]
    if (to === undefined || to < 0 || to >= total) return
    event.preventDefault()
    onMove(to)
  }

  return (
    <div className="flex min-w-0 flex-col gap-1 py-0.5" onKeyDown={handleKeyDown}>
      <div className="flex min-w-0 items-start gap-2">
        <span
          aria-hidden
          className="text-muted-foreground w-4 shrink-0 pt-0.5 text-xs leading-5 tabular-nums"
        >
          {position}
        </span>
        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              ref={field}
              value={draft.text}
              aria-label={`Step ${position} of ${total}`}
              onChange={(event) => setDraft({ editing, text: event.target.value })}
              onBlur={() => onCommit(draft.text, false)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  onCommit(draft.text, true)
                } else if (event.key === "Escape") {
                  event.preventDefault()
                  event.stopPropagation()
                  onCancel()
                }
              }}
              className={cn(
                "bg-background -my-0.5 w-full rounded-md border px-1.5 py-0.5 text-base leading-5 font-medium sm:text-sm",
                "focus-visible:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]"
              )}
            />
          ) : locked ? (
            <p className="text-sm leading-5 font-medium text-pretty [overflow-wrap:anywhere]">
              {title}
            </p>
          ) : (
            <button
              ref={titleRef}
              type="button"
              onClick={onEdit}
              className={cn(
                "hover:bg-muted -mx-1 -my-0.5 block w-full rounded-md px-1 py-0.5 text-start text-sm leading-5 font-medium text-pretty [overflow-wrap:anywhere] transition-colors",
                focusRing
              )}
            >
              {title || <span className="text-muted-foreground">Untitled step</span>}
              <span className="sr-only">. Press Enter to rename it.</span>
            </button>
          )}
        </div>
        {locked ? null : (
          <button
            type="button"
            aria-label={`Remove step ${position}, ${title || "untitled"}`}
            onClick={onRemove}
            className={cn(
              "text-muted-foreground hover:bg-muted hover:text-foreground relative grid size-6 shrink-0 place-items-center rounded-md transition-colors",
              focusRing,
              "pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
            )}
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
              <path
                d="m4.5 4.5 7 7m0-7-7 7"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
      {risk || tool ? (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 ps-6">
          {risk ? (
            <StatusBadge tone={RISK[risk].tone} size="sm">
              {RISK[risk].label}
            </StatusBadge>
          ) : null}
          {tool ? (
            <span className="text-muted-foreground font-mono text-xs [overflow-wrap:anywhere]">
              {tool}
            </span>
          ) : null}
        </div>
      ) : null}
      {detail ? (
        <p className="text-muted-foreground ps-6 text-xs leading-5 text-pretty [overflow-wrap:anywhere]">
          {detail}
        </p>
      ) : null}
    </div>
  )
}

/**
 * The plan an agent proposes before it runs, which a person can change: steps to rename in place,
 * remove, reorder by handle or with Alt and an arrow, and add to, then Run plan or ask for another.
 * Once it runs, pass locked and it reads as a plain list.
 */
export function PlanEditor({
  steps: stepsProp,
  defaultSteps,
  onStepsChange,
  title = "Plan",
  estimate,
  locked = false,
  onRun,
  onRegenerate,
  className,
  ...props
}: PlanEditorProps) {
  const uid = React.useId()
  const reduce = useReducedMotion() ?? false
  const [internal, setInternal] = React.useState(defaultSteps ?? [])
  const steps = stepsProp ?? internal
  const total = steps.length

  const [editing, setEditing] = React.useState<string | null>(null)
  // A step added and then left empty goes again, so an accidental Add leaves no blank row.
  const added = React.useRef<string | null>(null)
  const [news, setNews] = React.useState<{ key: number; text: string } | null>(null)
  const [trouble, setTrouble] = React.useState("")
  const titles = React.useRef(new Map<string, HTMLButtonElement>())
  const next = React.useRef<string | null>(null)
  const addButton = React.useRef<HTMLButtonElement>(null)
  const made = React.useRef(0)

  // A step that leaves while it is being edited, or a plan that locks, ends the edit.
  if (editing && (locked || !steps.some((step) => step.id === editing))) setEditing(null)

  // Focus stays on a step that was renamed, and goes to the one that took a removed step's place, or
  // to Add, rather than to the page.
  React.useEffect(() => {
    const id = next.current
    if (!id) return
    next.current = null
    ;(titles.current.get(id) ?? addButton.current)?.focus()
  })

  function say(text: string) {
    setNews((last) => ({ key: (last?.key ?? 0) + 1, text }))
  }

  function change(list: PlanStep[]) {
    if (stepsProp === undefined) setInternal(list)
    onStepsChange?.(list)
  }

  function move(step: PlanStep, from: number, to: number) {
    const list = steps.slice()
    list.splice(from, 1)
    list.splice(to, 0, step)
    change(list)
    say(`${step.title || "Untitled step"}, position ${to + 1} of ${total}.`)
  }

  function remove(step: PlanStep, at: number) {
    const list = steps.filter((each) => each.id !== step.id)
    next.current = (list[at] ?? list[at - 1])?.id ?? step.id
    change(list)
    say(
      `Removed ${step.title || "untitled step"}. ${list.length} ${list.length === 1 ? "step" : "steps"} left.`
    )
  }

  function commit(step: PlanStep, draft: string, refocus: boolean) {
    const title = draft.trim()
    if (refocus) next.current = step.id
    setEditing(null)
    // An empty title on a step that was just added takes the step with it.
    if (!title && added.current === step.id) {
      added.current = null
      change(steps.filter((each) => each.id !== step.id))
      return say("The new step was left empty, so it is gone.")
    }
    added.current = null
    if (!title || title === step.title) return
    change(steps.map((each) => (each.id === step.id ? { ...each, title } : each)))
    say(`Renamed to ${title}.`)
  }

  function add() {
    const id = `${uid}step-${++made.current}`
    added.current = id
    change([...steps, { id, title: "" }])
    setEditing(id)
    say(`Added step ${total + 1} of ${total + 1}.`)
  }

  function run() {
    setTrouble("")
    const result = Promise.resolve(onRun?.(steps))
    result.catch(() => setTrouble("The plan did not start, so nothing has run."))
    return result
  }

  const body = (step: PlanStep, index: number) => (
    <StepBody
      step={step}
      position={index + 1}
      total={total}
      locked={locked}
      editing={editing === step.id}
      titleRef={(element) => {
        if (element) titles.current.set(step.id, element)
        else titles.current.delete(step.id)
      }}
      onEdit={() => setEditing(step.id)}
      onCommit={(draft, refocus) => commit(step, draft, refocus)}
      onCancel={() => {
        next.current = step.id
        setEditing(null)
        if (added.current === step.id) {
          added.current = null
          change(steps.filter((each) => each.id !== step.id))
        }
      }}
      onRemove={() => remove(step, index)}
      onMove={(to) => move(step, index, to)}
    />
  )

  return (
    <section
      data-slot="plan-editor"
      aria-labelledby={`${uid}title`}
      className={cn("bg-card text-card-foreground w-full rounded-2xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30", className)}
      {...props}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 pt-5 pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 id={`${uid}title`} className="font-semibold tracking-tight text-pretty">
            {title}
          </h2>
          {locked ? (
            <StatusBadge tone="info" live size="sm">
              Running
            </StatusBadge>
          ) : null}
        </div>
        <p className="text-muted-foreground text-sm tabular-nums">
          {total} {total === 1 ? "step" : "steps"}
          {estimate ? <span className="text-muted-foreground/70"> · {estimate}</span> : null}
        </p>
      </header>

      <div className="mx-2 mb-2 rounded-xl bg-muted/60 dark:bg-background/50 p-2">
        {total === 0 ? (
          <p className="text-muted-foreground px-1 py-2 text-sm">
            {locked ? "This plan has no steps." : "No steps yet. Add the first one below."}
          </p>
        ) : locked ? (
          <ol className="flex flex-col gap-2">
            {steps.map((step, index) => (
              <li key={step.id} className="bg-card rounded-lg border px-3 py-2">
                {body(step, index)}
              </li>
            ))}
          </ol>
        ) : (
          <ReorderList
            values={steps}
            onReorder={change}
            getKey={(step) => step.id}
            getLabel={(step) => step.title || "Untitled step"}
            aria-labelledby={`${uid}title`}
            itemClassName="items-start gap-1 p-2"
            className="gap-2"
          >
            {body}
          </ReorderList>
        )}

        {locked ? null : (
          <div className="flex ps-1 pt-2">
            <button type="button" ref={addButton} onClick={add} className={pill}>
              <Plus />
              Add a step
            </button>
          </div>
        )}
      </div>

      {onRun || onRegenerate ? (
        <footer className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pt-2 pb-5">
          {onRun ? (
            <AsyncButton
              onClick={run}
              disabled={locked || total === 0}
              pendingLabel="Starting…"
              successLabel="Running"
              errorLabel="Try again"
              className="h-9 text-sm"
            >
              Run plan
            </AsyncButton>
          ) : null}
          {onRegenerate ? (
            <AsyncButton
              onClick={onRegenerate}
              disabled={locked}
              pendingLabel="Thinking…"
              successLabel="New plan"
              errorLabel="Try again"
              className="bg-background text-foreground hover:bg-muted bg-none inset-shadow-none dark:bg-input/30 dark:hover:bg-input/50 h-9 border text-sm"
            >
              Ask for a new plan
            </AsyncButton>
          ) : null}
          <AnimatePresence initial={false}>
            {trouble ? (
              <motion.p
                role="alert"
                className="text-destructive min-w-0 flex-1 basis-48 text-xs text-pretty"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={reduce ? { duration: 0.15, y: { duration: 0 } } : SPRING}
              >
                {trouble}
              </motion.p>
            ) : null}
          </AnimatePresence>
          {locked ? (
            <p className="text-muted-foreground min-w-0 flex-1 basis-48 text-end text-xs empty:hidden">
              The plan is running. Watch it in the steps below.
            </p>
          ) : null}
        </footer>
      ) : null}

      <p role="status" className="sr-only">
        {news ? <span key={news.key}>{news.text}</span> : null}
      </p>
    </section>
  )
}
