"use client"

import * as React from "react"
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type StepperStep<Id extends string = string> = {
  id: Id
  label: string
  /** A few words under the label. */
  description?: string
}

export interface StepperProps<Id extends string = string> extends Omit<React.ComponentProps<"div">, "children"> {
  /** Every step, in order. */
  steps: readonly StepperStep<Id>[]
  /** The id of the step someone is on. When it is none of theirs, all of them are done. */
  current: string
  /** The ids of the steps that are done. Left out, those before the current one are. */
  completed?: readonly string[]
  /** Makes the steps that are done buttons, and is called with the id of the one pressed. */
  onStepClick?: (id: NoInfer<Id>) => void
  /** In a row, or one under another. */
  orientation?: "horizontal" | "vertical"
  /** What there is to do in the current step. */
  children?: React.ReactNode
}

const EASE = [0.22, 1, 0.36, 1] as const
const INSTANT = { duration: 0 }
const FILL = { type: "spring", stiffness: 220, damping: 30 } as const
const FIT = { type: "spring", stiffness: 400, damping: 40 } as const

// A row of this many steps takes this much room, and in less it is a bar.
const ROOM = [
  { steps: 3, bar: "@md/stepper:hidden", row: "@max-md/stepper:hidden" },
  { steps: 4, bar: "@xl/stepper:hidden", row: "@max-xl/stepper:hidden" },
  { steps: 6, bar: "@2xl/stepper:hidden", row: "@max-2xl/stepper:hidden" },
  { steps: Infinity, bar: "@4xl/stepper:hidden", row: "@max-4xl/stepper:hidden" },
]

/** A step, and how it stands. */
type Stand = {
  step: StepperStep
  number: number
  done: boolean
  here: boolean
  /** Goes to it, where it is done and there is something to call. */
  onClick?: () => void
  /** Whether it is a button. The current one stays one, or pressing it would lose focus. */
  pressable: boolean
}

function StepBody({
  stand: { here, onClick, pressable },
  className,
  children,
}: {
  stand: Stand
  className: string
  children: React.ReactNode
}) {
  return pressable ? (
    <button
      type="button"
      aria-disabled={here || undefined}
      tabIndex={here ? -1 : undefined}
      onClick={onClick}
      className={cn("group/step outline-none aria-disabled:cursor-default", className)}
    >
      {children}
    </button>
  ) : (
    <div className={className}>{children}</div>
  )
}

function StepName({ stand: { step, done, here, onClick }, className }: { stand: Stand; className?: string }) {
  return (
    <span className={cn("max-w-full min-w-0", className)}>
      <span
        className={cn(
          "block text-sm break-words",
          onClick && "group-hover/step:underline group-hover/step:underline-offset-4",
          here ? "font-medium" : done ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {done ? <span className="sr-only">Completed: </span> : null}
        {step.label}
      </span>
      {step.description ? (
        <span className="mt-0.5 block text-xs text-pretty break-words text-muted-foreground">{step.description}</span>
      ) : null}
    </span>
  )
}

/** A step's number, which becomes a tick once the step is done. */
function StepMark({ stand: { number, done, here } }: { stand: Stand }) {
  const reduce = useReducedMotion()
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-7 shrink-0 place-items-center rounded-full border text-xs font-medium tabular-nums transition-[background-color,border-color,color,box-shadow] duration-300 motion-reduce:transition-none",
        "group-focus-visible/step:ring-[3px] group-focus-visible/step:ring-ring/50",
        done
          ? "border-primary bg-primary text-primary-foreground"
          : here
            ? "border-primary bg-background text-primary delay-150"
            : "bg-background text-muted-foreground"
      )}
    >
      <motion.span
        initial={false}
        animate={done ? { opacity: 0, scale: 0.5 } : { opacity: 1, scale: 1 }}
        transition={reduce ? INSTANT : { duration: 0.2, ease: EASE }}
      >
        {number}
      </motion.span>
      <svg viewBox="0 0 16 16" fill="none" className="absolute size-4">
        <motion.path
          d="m3.5 8.5 3 3 6-7"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={done ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          transition={
            reduce ? INSTANT : { duration: 0.35, ease: EASE, delay: done ? 0.1 : 0, opacity: { duration: 0.1 } }
          }
        />
      </svg>
    </span>
  )
}

/** A line that fills, from the step before it to the one after. */
function Line({ full, upright = false, className }: { full: boolean; upright?: boolean; className?: string }) {
  const reduce = useReducedMotion()
  const scale = full ? 1 : 0
  return (
    <span aria-hidden className={cn("block overflow-hidden rounded-full bg-border", className)}>
      <motion.span
        initial={false}
        animate={upright ? { scaleY: scale } : { scaleX: scale }}
        transition={reduce ? INSTANT : { ...FILL, delay: full ? 0.1 : 0 }}
        className={cn("block size-full bg-primary", upright ? "origin-top" : "origin-[0%_50%] rtl:origin-[100%_50%]")}
      />
    </span>
  )
}

/** What is in a step, out of reach once it slides out. Focus comes to it. */
function StepPanel({ label, children }: { label: string | undefined; children: React.ReactNode }) {
  const present = useIsPresent()
  return (
    <div
      role="group"
      aria-label={label}
      tabIndex={-1}
      inert={!present}
      data-slot="stepper-panel"
      className="outline-none"
    >
      {children}
    </div>
  )
}

// The side it comes from is where text ends, so it turns with the direction of the page.
const SLIDE = {
  enter: (way: number) => ({ opacity: 0, "--x": `${way * 2.5}rem` }),
  stay: { opacity: 1, "--x": "0rem" },
  leave: (way: number) => ({ opacity: 0, "--x": `${way * -2.5}rem` }),
}

/**
 * Where someone is in a form of several steps: those that are done have a tick, and the lines between
 * them fill. Where there is no room for a row it is a bar, over the name of the step. With children,
 * what is in the step slides in from the side it is on, and the height follows.
 */
export function Stepper<const Id extends string>({
  steps,
  current,
  completed,
  onStepClick,
  orientation = "horizontal",
  children,
  className,
  ...props
}: StepperProps<Id>) {
  const reduce = useReducedMotion()
  const found = steps.findIndex((step) => step.id === current)
  const index = found === -1 ? steps.length : found
  const vertical = orientation === "vertical"
  const hasPanel = children !== undefined && children !== null
  const stands = steps.map((step, at): Stand => {
    const done = completed ? completed.includes(step.id) : at < index
    const here = at === index
    const onClick = onStepClick && done && !here ? () => onStepClick(step.id) : undefined
    const pressable = Boolean(onStepClick) && (done || here)
    return { step, number: at + 1, done, here, onClick, pressable }
  })

  // Which way someone went last: 1 on, -1 back.
  const [turn, setTurn] = React.useState({ current, index, way: 1 })
  const [sliding, setSliding] = React.useState(false)
  if (turn.current !== current) {
    setTurn({ current, index, way: index < turn.index ? -1 : 1 })
    setSliding(hasPanel)
  }

  // The height of what is in the step, so that it can be animated.
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number | "auto">("auto")
  React.useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return
    // It has no size on a page that is left, which Next.js keeps.
    const observer = new ResizeObserver(() => body.offsetHeight && setHeight(body.offsetHeight))
    observer.observe(body)
    return () => observer.disconnect()
  }, [hasPanel])

  // Whether what was used last is in the step. Safari does not focus a button that is pressed.
  const inside = React.useRef(false)
  React.useEffect(() => {
    const note = (event: Event) => {
      inside.current = Boolean(bodyRef.current?.contains(event.target as Node))
    }
    document.addEventListener("pointerdown", note, true)
    document.addEventListener("focusin", note, true)
    return () => {
      document.removeEventListener("pointerdown", note, true)
      document.removeEventListener("focusin", note, true)
    }
  }, [])

  // Someone who goes on from inside a step is taken to the next one.
  const shown = React.useRef(current)
  React.useLayoutEffect(() => {
    if (shown.current === current) return
    shown.current = current
    if (!inside.current) return
    const panel = bodyRef.current?.querySelector<HTMLElement>(
      "[data-slot=stepper-panel]:not([inert])"
    )
    // Unless a field in it has taken focus already.
    if (!panel?.contains(document.activeElement)) panel?.focus()
  }, [current])

  // With something beside it, a column needs room as well. By itself it is never a bar.
  const room = vertical ? ROOM[2] : ROOM.find(({ steps: most }) => steps.length <= most)
  const hasBar = !vertical || hasPanel

  const list = vertical ? (
    <ol className={cn("flex flex-col", hasBar && room?.row)}>
      {stands.map((stand, at) => (
        <li
          key={stand.step.id}
          aria-current={stand.here ? "step" : undefined}
          className="relative flex pb-6 last:pb-0"
        >
          <StepBody stand={stand} className="flex items-start gap-3 text-start">
            <StepMark stand={stand} />
            <StepName stand={stand} className="pt-1" />
          </StepBody>
          {at < steps.length - 1 ? (
            <Line upright full={stand.done} className="absolute start-3.25 top-8 bottom-1 w-0.5" />
          ) : null}
        </li>
      ))}
    </ol>
  ) : (
    <ol className={cn("flex", room?.row)}>
      {stands.map((stand, at) => (
        <li
          key={stand.step.id}
          aria-current={stand.here ? "step" : undefined}
          className="relative min-w-0 flex-1 last:max-w-40 last:flex-none"
        >
          <StepBody stand={stand} className="flex flex-col items-start gap-2 text-start">
            <StepMark stand={stand} />
            <StepName stand={stand} className={at < steps.length - 1 ? "pe-3" : undefined} />
          </StepBody>
          {at < steps.length - 1 ? (
            <Line full={stand.done} className="absolute start-9 end-2 top-3.25 h-0.5" />
          ) : null}
        </li>
      ))}
    </ol>
  )

  const here = stands[index]
  const bar = hasBar ? (
    <div className={room?.bar}>
      <p aria-hidden className="text-xs text-muted-foreground tabular-nums">
        {here
          ? `Step ${here.number} of ${steps.length}`
          : stands.every(({ done }) => done)
            ? `All ${steps.length} steps done`
            : `${stands.filter(({ done }) => done).length} of ${steps.length} steps done`}
      </p>
      {here ? <p aria-hidden className="mt-0.5 font-medium break-words">{here.step.label}</p> : null}
      {here?.step.description ? (
        <p aria-hidden className="mt-0.5 text-sm text-pretty break-words text-muted-foreground">
          {here.step.description}
        </p>
      ) : null}
      <ol className="mt-3 flex gap-1">
        {stands.map((stand) => (
          <li
            key={stand.step.id}
            aria-current={stand.here ? "step" : undefined}
            className="relative min-w-0 flex-1"
          >
            <StepBody
              stand={stand}
              // A finger has 44px to press.
              className={cn("block w-full", stand.pressable && "after:absolute after:-inset-y-5 after:inset-x-0")}
            >
              <Line
                full={stand.done || stand.here}
                className="h-1 group-focus-visible/step:ring-[3px] group-focus-visible/step:ring-ring/50"
              />
              <StepName stand={stand} className="sr-only" />
            </StepBody>
          </li>
        ))}
      </ol>
    </div>
  ) : null

  return (
    <div
      data-slot="stepper"
      data-orientation={orientation}
      className={cn("@container/stepper w-full min-w-0", className)}
      {...props}
    >
      <div
        className={cn(
          hasPanel && "grid gap-8",
          hasPanel && vertical && "@2xl/stepper:grid-cols-[minmax(10rem,auto)_minmax(0,1fr)] @2xl/stepper:gap-12"
        )}
      >
        {bar ? (
          <div>
            {bar}
            {list}
          </div>
        ) : (
          list
        )}
        {hasPanel ? (
          <motion.div
            initial={false}
            animate={{ height }}
            transition={reduce ? INSTANT : FIT}
            // Only while it slides. At rest it would cut off what opens out of a step, such as a menu,
            // and hold what is fixed to the window.
            data-sliding={sliding || undefined}
            className="group/panel -m-1 min-w-0 data-sliding:overflow-clip"
          >
            <div ref={bodyRef} className="relative p-1">
              <AnimatePresence
                initial={false}
                mode="popLayout"
                custom={turn.way}
                onExitComplete={() => setSliding(false)}
              >
                <motion.div
                  key={current}
                  custom={turn.way}
                  variants={SLIDE}
                  initial="enter"
                  animate="stay"
                  exit="leave"
                  transition={reduce ? INSTANT : { duration: 0.35, ease: EASE }}
                  className="group-data-sliding/panel:translate-x-(--x) rtl:group-data-sliding/panel:-translate-x-(--x)"
                >
                  <StepPanel label={here?.step.label}>{children}</StepPanel>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        ) : null}
      </div>
    </div>
  )
}
