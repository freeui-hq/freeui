"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

import { cn } from "@/lib/utils"

/** One part of the whole. Defaults to the theme's chart colours in order. */
export type MixPart<Id extends string = string> = { id: Id; label: string; color?: string }

/** How much each part has, by its id. */
export type Mix<Id extends string = string> = Record<Id, number>

export interface MixSliderProps<Id extends string = string> extends Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "role"> {
  /** What the whole is split between, in order. Two to eight of them. */
  parts: readonly MixPart<Id>[]
  /** Names the slider for screen readers. */
  label: string
  /** Controlled: how much each part has. */
  value?: Partial<Mix<NoInfer<Id>>>
  /** Uncontrolled: how much each part has at first. Without it they share the whole evenly. */
  defaultValue?: Partial<Mix<NoInfer<Id>>>
  /** Called with the whole mix whenever it changes, also during a drag. */
  onValueChange?: (value: Mix<NoInfer<Id>>) => void
  /** What the parts add up to, always. */
  total?: number
  /** The smallest change. It goes into the total a whole number of times. */
  step?: number
  /** The least that each part keeps. */
  min?: number
  /** Formats an amount. Defaults to a percentage when the total is 100. */
  formatValue?: (value: number) => string
  /** The mix that was meant: a thin second bar, and how far off each part is in the legend. */
  target?: Partial<Mix<NoInfer<Id>>>
  /** Shows the mix without the edges to drag. */
  readOnly?: boolean
  /** The same, but dimmed, and a form leaves it out. */
  disabled?: boolean
  /** Adds hidden inputs to a form, one for each part, named after this and its id: "mix.guides". */
  name?: string
}

/** The parts from one place to another. */
type Span = readonly [from: number, to: number]

/** A press on an edge, or on two that are too close together to tell until it moves. */
type Drag = {
  pointer: number
  x: number
  near: number[]
  edge: number
  /** How far from the edge the pointer took hold of it, in px. */
  grip: number
  /** The edges at the start. What gets pushed goes back to these. */
  start: number[]
  /** The edges as they were last passed on. */
  sent: number[]
  moved: boolean
}

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** Width of the gap that an edge sits in, in px. */
const GAP = 10
/** How far from an edge a press still takes hold of it, in px. */
const REACH = { mouse: 11, touch: 22 }
/** Two taps on an edge less than this many ms apart are a double tap. */
const DOUBLE_TAP_MS = 400

// --chart-1 to --chart-5 where the theme has them. Some themes have none, so each falls back to
// a colour built from tokens every shadcn/ui theme defines.
const FALLBACKS = [
  "var(--primary)",
  "var(--muted-foreground)",
  "color-mix(in srgb, var(--primary) 50%, var(--foreground))",
  "color-mix(in srgb, var(--muted-foreground) 45%, var(--foreground))",
  "color-mix(in srgb, var(--primary) 45%, var(--muted-foreground))",
]

/** The five chart colours, then tints and shades of them. */
function chartColor(index: number) {
  const base = `var(--chart-${(index % 5) + 1}, ${FALLBACKS[index % 5]})`
  const round = Math.floor(index / 5)
  if (round === 0) return base
  // The first round fades toward --muted-foreground, which every theme keeps readable on its
  // background. Toward --background it would sink into the card.
  const toward = round === 1 ? "var(--muted-foreground)" : round % 2 === 1 ? "var(--background)" : "var(--foreground)"
  return `color-mix(in srgb, ${base} ${round < 3 ? 60 : 35}%, ${toward})`
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/*
 * How the total stays exact. The mix is not kept as amounts, which would have to be evened up after
 * every change, but as edges: the steps that come before each part, and after the last. [0, 40, 75,
 * 100] is parts of 40, 35 and 25. Edges are whole numbers in rising order, the first is always 0 and
 * the last is always all the steps there are. A part is the gap between two edges, so wherever the
 * edges between them go, the gaps add up to the last edge less the first, which is the total.
 */

/** A mix as edges. One that does not add up to the total is scaled until it does, by the largest remainder. */
function toEdges(parts: readonly MixPart[], mix: Partial<Mix> | undefined, steps: number, least: number, unit: number) {
  const spare = steps - least * parts.length
  const wanted = parts.map(({ id }) => {
    const over = (mix?.[id] ?? 0) / unit - least
    return over > 0 && Number.isFinite(over) ? over : 0
  })
  const sum = wanted.reduce((all, part) => all + part, 0)
  const shares = wanted.map((part) => (sum ? (part / sum) * spare : spare / parts.length))
  const whole = shares.map((share) => Math.floor(share + 1e-9))
  const short = spare - whole.reduce((all, part) => all + part, 0)
  shares
    .map((share, i) => ({ i, rest: share - whole[i]! }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i)
    .slice(0, short)
    .forEach(({ i }) => whole[i]!++)
  const edges = [0]
  for (const part of whole) edges.push(edges[edges.length - 1]! + least + part)
  return edges
}

/** Moves one edge. The others stay where they are until it reaches them, and then it pushes them along. */
function moveEdge(edges: number[], edge: number, to: number, least: number) {
  const last = edges.length - 1
  const at = clamp(to, edge * least, edges[last]! - (last - edge) * least)
  return edges.map((other, i) => {
    if (i === 0 || i === last) return other
    const beside = at + (i - edge) * least
    return i < edge ? Math.min(other, beside) : i > edge ? Math.max(other, beside) : at
  })
}

const same = (a: number[], b: number[]) => a.length === b.length && a.every((edge, i) => edge === b[i])

/** Text on one line that is there only when all of it fits: what does not fit wraps out of sight. */
function Fitting({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("flex h-5 flex-wrap overflow-hidden leading-5", className)}>
      <span className="h-5 w-px -me-px" />
      <span suppressHydrationWarning className="whitespace-nowrap">
        {children}
      </span>
    </span>
  )
}

interface SegmentProps extends Pick<React.ComponentProps<"div">, "className" | "style" | "children" | "onPointerEnter"> {
  shown: MotionValue<number[]>
  index: number
}

/** A part in the bar, as wide as its share, which it takes from the motion value without a render. */
function Segment({ shown, index, className, style, ...props }: SegmentProps) {
  const flexGrow = useTransform(shown, (edges) => Math.max(0, (edges[index + 1] ?? 0) - (edges[index] ?? 0)))
  return <motion.div className={cn("@container min-w-0 basis-0 overflow-hidden", className)} style={{ ...style, flexGrow }} {...props} />
}

/**
 * Splits a whole between several parts. One bar with an edge to drag between each two of them, so
 * that the parts always add up to the whole, over a legend with the figures. An edge pushes the next
 * one along when it reaches it, and lets it back within the same drag.
 */
export function MixSlider<const Id extends string>({
  parts,
  label,
  value,
  defaultValue,
  onValueChange,
  total = 100,
  step = 1,
  min = 0,
  formatValue,
  target,
  readOnly: isReadOnly = false,
  disabled = false,
  name,
  className,
  ref,
  ...props
}: MixSliderProps<Id>) {
  const reduce = useReducedMotion()
  const [internal, setInternal] = React.useState(defaultValue)
  // The edge being dragged, and how the edges were when that began.
  const [held, setHeld] = React.useState<{ edge: number; start: number[] } | null>(null)
  const [hovered, setHovered] = React.useState<Span | null>(null)
  const [focused, setFocused] = React.useState<Span | null>(null)
  const [pinned, setPinned] = React.useState<number | null>(null)
  const [stop, setStop] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!)
  const barRef = React.useRef<HTMLDivElement>(null)
  const handles = React.useRef<(HTMLElement | null)[]>([])
  const drag = React.useRef<Drag | null>(null)
  // The edge pressed last, when, and how many times in a row without dragging it.
  const tap = React.useRef({ edge: 0, at: -Infinity, count: 0 })
  // Key presses on one edge, one after another, are like one drag.
  const run = React.useRef<{ edge: number; start: number[]; sent: number[] } | null>(null)

  const readOnly = isReadOnly || disabled
  const last = parts.length
  const steps = Math.max(1, Math.round(total / step))
  const unit = total / steps
  const least = clamp(Math.ceil(min / unit - 1e-9), 0, Math.floor(steps / Math.max(1, last)))
  const edges = toEdges(parts, value ?? internal, steps, least, unit)
  const meant = target && toEdges(parts, target, steps, 0, unit)

  // Without the noise of multiplying fractions: 3 × 0.1 is 0.3.
  const amount = (count: number) => Number((count * unit).toPrecision(12))
  const format = formatValue ?? ((each: number) => (total === 100 ? `${each}%` : `${each}`))
  const sizeOf = (index: number) => edges[index + 1]! - edges[index]!

  // What the bar shows. A drag moves it in between the steps, under the finger, and everything else
  // springs it to where the edges are.
  const shown = useMotionValue(edges)
  const key = edges.join(" ")
  React.useLayoutEffect(() => {
    if (held) return
    const to = key.split(" ").map(Number)
    const from = shown.get()
    if (same(from, to)) return
    if (reduce || from.length !== to.length) {
      shown.jump(to)
      return
    }
    const controls = animate(0, 1, {
      ...SPRING,
      onUpdate: (progress) => shown.set(to.map((edge, i) => from[i]! + (edge - from[i]!) * progress)),
    })
    return () => controls.stop()
  }, [key, held, reduce, shown])

  // A tap lights a part until the next tap anywhere else.
  React.useEffect(() => {
    if (pinned === null) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setPinned(null)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [pinned])

  function change(next: number[]) {
    // The parts were others when this drag began.
    if (next.length !== parts.length + 1) return
    const mix = Object.fromEntries(parts.map(({ id }, i) => [id, amount(next[i + 1]! - next[i]!)])) as Mix<Id>
    if (value === undefined) setInternal(mix)
    onValueChange?.(mix)
  }

  /** Gives the parts on both sides of an edge the same. Of an odd number, the first gets one more. */
  function evenOut(edge: number) {
    const middle = Math.ceil((edges[edge - 1]! + edges[edge + 1]!) / 2)
    if (middle !== edges[edge]) change(edges.map((at, i) => (i === edge ? middle : at)))
  }

  /** Turns places along the bar, in px from its start, into steps and back. */
  function ruler() {
    const bar = barRef.current!
    const box = bar.getBoundingClientRect()
    const rtl = getComputedStyle(bar).direction === "rtl"
    const room = box.width - GAP * (last - 1)
    return {
      rtl,
      along: (x: number) => (rtl ? box.right - x : x - box.left),
      place: (edge: number, at: number) => GAP * (edge - 0.5) + (at / steps) * room,
      stepsAt: (edge: number, place: number) => ((place - GAP * (edge - 0.5)) / room) * steps,
    }
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("button")) return
    const { along, place } = ruler()
    const touch = event.pointerType === "touch"
    const x = along(event.clientX)
    const now = shown.get()
    // Where edges are close together their reach overlaps, so the press goes to the nearest one.
    const reached = now
      .map((at, edge) => ({ edge, away: Math.abs(x - place(edge, at)) }))
      .filter(({ edge, away }) => !readOnly && edge > 0 && edge < last && away <= (touch ? REACH.touch : REACH.mouse))
      .sort((a, b) => a.away - b.away)
    const nearest = reached[0]
    if (!nearest) {
      tap.current = { edge: 0, at: -Infinity, count: 0 }
      const part = (event.target as Element).closest<HTMLElement>("[data-part]")?.dataset.part
      if (touch) setPinned(part === undefined || Number(part) === pinned ? null : Number(part))
      return
    }
    const near = touch ? reached.filter(({ away }) => away - nearest.away < 12).map(({ edge }) => edge) : [nearest.edge]
    const { edge } = nearest
    // The browser sends what follows to the edge, so a mouse press focuses it too.
    handles.current[edge]?.setPointerCapture(event.pointerId)
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      near,
      edge,
      grip: x - place(edge, now[edge]!),
      start: edges,
      sent: edges,
      moved: false,
    }
    if (tap.current.edge !== edge) tap.current = { edge, at: -Infinity, count: 0 }
    run.current = null
    setPinned(null)
    setHeld({ edge, start: edges })
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (current?.pointer !== event.pointerId) return
    const { rtl, along, place, stepsAt } = ruler()
    if (!current.moved) {
      const by = event.clientX - current.x
      if (Math.abs(by) < (event.pointerType === "touch" ? 4 : 1)) return
      current.moved = true
      // Between edges that are close together, pulling one way or the other says which was meant.
      if (current.near.length > 1) {
        current.edge = by < 0 !== rtl ? Math.min(...current.near) : Math.max(...current.near)
        current.grip = along(current.x) - place(current.edge, shown.get()[current.edge]!)
        setHeld({ edge: current.edge, start: current.start })
      }
    }
    const to = stepsAt(current.edge, along(event.clientX) - current.grip)
    shown.set(moveEdge(current.start, current.edge, to, least))
    const next = moveEdge(current.start, current.edge, Math.round(to), least)
    if (same(next, current.sent)) return
    current.sent = next
    change(next)
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (current?.pointer !== event.pointerId) return
    drag.current = null
    setHeld(null)
    tap.current.count = current.moved ? 0 : tap.current.count + 1
    if (current.moved) return
    // Two quick taps are a double click, which not every phone reports.
    if (event.pointerType === "touch" && event.timeStamp - tap.current.at < DOUBLE_TAP_MS) evenOut(current.edge)
    tap.current.at = event.timeStamp
  }

  function handlePointerCancel(event: React.PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (current?.pointer !== event.pointerId) return
    drag.current = null
    setHeld(null)
    // The finger turned out to be scrolling the page.
    if (!same(current.sent, current.start)) change(current.start)
  }

  function handleEdgeKey(event: React.KeyboardEvent<HTMLDivElement>, edge: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.currentTarget.closest("fieldset:disabled")) return
    // As its button does, which Tab skips in Safari unless it is set not to.
    if (event.key === "Enter") return evenOut(edge)
    const by = event.shiftKey ? 10 : 1
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -by : by
    const moves: Record<string, number> = {
      ArrowRight: forward,
      ArrowLeft: -forward,
      ArrowUp: by,
      ArrowDown: -by,
      PageUp: 10,
      PageDown: -10,
      Home: -steps,
      End: steps,
    }
    const move = moves[event.key]
    if (move === undefined) return
    event.preventDefault()
    const current = run.current?.edge === edge && same(run.current.sent, edges) ? run.current : { edge, start: edges, sent: edges }
    current.sent = moveEdge(current.start, edge, edges[edge]! + move, least)
    run.current = current
    setFocused([edge - 1, edge])
    if (!same(current.sent, edges)) change(current.sent)
  }

  function handleLegendKey(event: React.KeyboardEvent<HTMLUListElement>) {
    const rows = Array.from(event.currentTarget.children) as HTMLElement[]
    const index = rows.indexOf(event.target as HTMLElement)
    const moves: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: rows.length - 1,
    }
    const next = moves[event.key]
    if (index === -1 || next === undefined) return
    event.preventDefault()
    rows[clamp(next, 0, rows.length - 1)]?.focus()
  }

  const items = parts.map((part, index) => {
    const size = sizeOf(index)
    const off = meant ? size - (meant[index + 1]! - meant[index]!) : 0
    return {
      ...part,
      color: part.color ?? chartColor(index),
      figure: format(amount(size)),
      off: !meant ? null : off === 0 ? "On target" : `${format(amount(Math.abs(off)))} ${off > 0 ? "over" : "under"}`,
    }
  })

  /** The parts an edge is between, with the next ones too where a part has no more to give. */
  function sides(edge: number) {
    let from = edge - 1
    let to = edge
    while (from > 0 && sizeOf(from) === least) from--
    while (to < last - 1 && sizeOf(to) === least) to++
    return items.slice(from, to + 1)
  }

  /** The parts on both sides of the edge being dragged, and those it has pushed. */
  function changing({ edge, start }: { edge: number; start: number[] }): Span {
    const places = items.flatMap((_, i) => (i === edge - 1 || i === edge || sizeOf(i) !== start[i + 1]! - start[i]! ? i : []))
    return [places[0]!, places[places.length - 1]!]
  }

  const lit = held ? changing(held) : (hovered ?? focused ?? (pinned === null ? null : ([pinned, pinned] as const)))
  const isDim = (index: number) => lit !== null && (index < lit[0] || index > lit[1])
  const enter = (span: Span) => (event: React.PointerEvent) => {
    if (event.pointerType !== "touch") setHovered(span)
  }
  const leave = (event: React.PointerEvent) => {
    if (event.pointerType !== "touch") setHovered(null)
  }
  const tabStop = clamp(stop, 0, Math.max(0, last - 1))
  const dimming = "transition-opacity duration-200 motion-reduce:transition-none"

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-slot="mix-slider"
      className={cn(
        "w-full text-sm in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:opacity-50",
        disabled && "opacity-50",
        className
      )}
      {...props}
    >
      <div
        ref={barRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={handlePointerUp}
        onPointerLeave={leave}
        onDoubleClick={() => {
          if (tap.current.edge && tap.current.count > 1) evenOut(tap.current.edge)
        }}
        className="relative flex h-14 touch-pan-y touch-pinch-zoom select-none"
        style={readOnly ? { gap: 4 } : undefined}
      >
        {items.map((item, index) => (
          <React.Fragment key={item.id}>
            {index > 0 && !readOnly ? (
              <div
                className="group/edge flex shrink-0"
                style={{ width: GAP }}
                onFocus={(event) => {
                  if (event.target.matches(":focus-visible")) setFocused([index - 1, index])
                }}
                onBlur={() => setFocused(null)}
              >
                <div
                  ref={(node) => {
                    handles.current[index] = node
                  }}
                  role="slider"
                  tabIndex={0}
                  suppressHydrationWarning
                  aria-label={`${items[index - 1]!.label} and ${item.label}`}
                  aria-valuemin={amount(index * least)}
                  aria-valuemax={amount(steps - (last - index) * least)}
                  aria-valuenow={amount(edges[index]!)}
                  aria-valuetext={sides(index)
                    .map((side) => `${side.label} ${side.figure}`)
                    .join(", ")}
                  data-held={held?.edge === index || undefined}
                  onKeyDown={(event) => handleEdgeKey(event, index)}
                  onPointerEnter={enter([index - 1, index])}
                  onBlur={() => {
                    run.current = null
                  }}
                  className="relative z-10 grid w-full cursor-ew-resize place-items-center rounded-full outline-none after:absolute after:inset-y-0 after:-inset-x-1.5 focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:after:-inset-x-[17px]"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "h-5 w-1 rounded-full bg-muted-foreground/50 transition-[height,background-color] duration-200 motion-reduce:transition-none forced-colors:bg-[CanvasText]",
                      "group-hover/edge:h-8 group-hover/edge:bg-foreground/60 group-focus-within/edge:bg-foreground/60",
                      held?.edge === index && "h-8 bg-foreground group-hover/edge:bg-foreground group-focus-within/edge:bg-foreground"
                    )}
                  />
                </div>
                {!held && Math.abs(sizeOf(index) - sizeOf(index - 1)) > 1 ? (
                  <button
                    type="button"
                    aria-label={`Even out ${items[index - 1]!.label} and ${item.label}`}
                    onClick={() => {
                      evenOut(index)
                      handles.current[index]?.focus()
                    }}
                    className={cn(
                      // Under the bar, where there is always the legend, and nothing around it cuts it off.
                      "invisible absolute top-full z-20 mt-1 h-6 w-17 rounded-full border bg-popover text-xs font-medium text-popover-foreground opacity-0 shadow-sm outline-none transition-[opacity,visibility] hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      // Reaches up to the bar, so the pointer gets from the edge to the button.
                      "after:absolute after:inset-x-0 after:bottom-full after:h-1.5 pointer-coarse:after:-top-1.5 pointer-coarse:after:-bottom-4 pointer-coarse:after:h-auto",
                      "group-hover/edge:visible group-hover/edge:opacity-100 group-has-focus-visible/edge:visible group-has-focus-visible/edge:opacity-100",
                      "pointer-coarse:group-focus-within/edge:visible pointer-coarse:group-focus-within/edge:opacity-100"
                    )}
                    style={{
                      insetInlineStart: `clamp(0px, calc(${GAP * (index - 0.5)}px + (100% - ${GAP * (last - 1)}px) * ${edges[index]! / steps} - 2.125rem), calc(100% - 4.25rem))`,
                    }}
                  >
                    Even out
                  </button>
                ) : null}
              </div>
            ) : null}
            <Segment
              shown={shown}
              index={index}
              data-part={index}
              onPointerEnter={enter([index, index])}
              className={cn(
                "rounded-[4px] bg-[color-mix(in_oklab,var(--part)_22%,var(--card))] text-[color-mix(in_oklab,var(--part)_35%,var(--foreground))] inset-ring inset-ring-foreground/10 forced-colors:border forced-colors:border-[CanvasText]",
                index === 0 && "rounded-s-lg",
                index === last - 1 && "rounded-e-lg",
                dimming,
                isDim(index) && "opacity-30"
              )}
              style={{ "--part": item.color } as React.CSSProperties}
            >
              <span aria-hidden className="flex h-full flex-col justify-center px-[clamp(0.375rem,12cqi,0.75rem)]">
                <Fitting className="font-semibold tabular-nums">{item.figure}</Fitting>
                <Fitting className="text-xs">{item.label}</Fitting>
              </span>
            </Segment>
          </React.Fragment>
        ))}
      </div>

      {meant ? (
        <div aria-hidden className="mt-1.5 flex h-1" style={{ gap: readOnly ? 4 : GAP }}>
          {items.map((item, index) => (
            <div
              key={item.id}
              className={cn("min-w-0 basis-0 rounded-full forced-colors:border forced-colors:border-[CanvasText]", dimming, isDim(index) && "opacity-30")}
              style={{ flexGrow: meant[index + 1]! - meant[index]!, background: `color-mix(in oklab, ${item.color} 55%, var(--card))` }}
            />
          ))}
        </div>
      ) : null}

      <ul
        role="list"
        onKeyDown={handleLegendKey}
        onPointerLeave={leave}
        className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-x-8 gap-y-0.5"
      >
        {items.map((item, index) => (
          <li
            key={item.id}
            tabIndex={index === tabStop ? 0 : -1}
            suppressHydrationWarning
            aria-label={[item.label, item.figure, item.off].filter(Boolean).join(", ")}
            onFocus={(event) => {
              setStop(index)
              if (event.currentTarget.matches(":focus-visible")) setFocused([index, index])
            }}
            onBlur={() => setFocused(null)}
            onPointerEnter={enter([index, index])}
            onPointerDown={(event) => {
              if (event.pointerType === "touch") setPinned(pinned === index ? null : index)
            }}
            className={cn(
              "flex items-center gap-2.5 rounded-sm py-1.5 outline-none pointer-coarse:min-h-11 focus-visible:ring-[3px] focus-visible:ring-ring/50",
              dimming,
              isDim(index) && "opacity-50"
            )}
          >
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-full inset-ring inset-ring-foreground/15"
              style={{ background: item.color }}
            />
            <span className="min-w-0 flex-1 break-words">{item.label}</span>
            {item.off ? (
              <span suppressHydrationWarning className="text-xs text-muted-foreground tabular-nums">
                {item.off}
              </span>
            ) : null}
            <span suppressHydrationWarning className="min-w-[4ch] text-end font-medium tabular-nums">
              {item.figure}
            </span>
          </li>
        ))}
      </ul>

      {name && !disabled
        ? items.map((item, index) => (
            <input key={item.id} type="hidden" name={`${name}.${item.id}`} value={amount(sizeOf(index))} />
          ))
        : null}
    </div>
  )
}
