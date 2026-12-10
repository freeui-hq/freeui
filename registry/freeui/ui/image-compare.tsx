"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface ImageCompareProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Shown left of the divider. Usually an <img> with object-cover, but any content works. */
  before: React.ReactNode
  /** Shown right of the divider, on top of before. Give it the same size and framing. */
  after: React.ReactNode
  /** Caption in the top left corner. null hides it. */
  beforeLabel?: React.ReactNode
  /** Caption in the top right corner. null hides it. */
  afterLabel?: React.ReactNode
  /** Where the divider starts when uncontrolled, from 0 (left edge) to 100 (right edge). */
  defaultPosition?: number
  /** Controlled position, from 0 to 100. */
  position?: number
  /** Called as the divider moves, with fractions while dragging. */
  onPositionChange?: (position: number) => void
}

/** A press that may turn into a drag. */
type Press = { id: number; x: number; y: number; dragging: boolean }

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** How far a touch moves, in px, before it counts as a swipe rather than a tap. */
const SLOP = 8

const clamp = (value: number) => Math.min(100, Math.max(0, value))

const captionClass =
  "pointer-events-none absolute top-3 rounded-full bg-background/85 px-2.5 py-1 text-xs font-medium text-foreground shadow-xs"

/**
 * Two versions of the same picture, one over the other, split by a divider. Press anywhere to
 * move the divider there, then drag to compare. On touch screens a vertical swipe still scrolls
 * the page. The handle is a slider: arrow keys, Page Up, Page Down, Home and End move it.
 */
export function ImageCompare({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  defaultPosition = 50,
  position: positionProp,
  onPositionChange,
  "aria-label": ariaLabel = "Before and after",
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onDragStart,
  ...props
}: ImageCompareProps) {
  const [internal, setInternal] = React.useState(defaultPosition)
  const position = clamp(positionProp ?? internal)
  const reduce = useReducedMotion()
  const shown = useMotionValue(position)
  const clipPath = useTransform(shown, (value) => `inset(0 0 0 ${value}%)`)
  const lineLeft = useTransform(shown, (value) => `${value}%`)
  // The handle stops short of the edges, so it and its focus ring are never cut off.
  const handleLeft = useTransform(shown, (value) => `clamp(1.5rem, ${value}%, calc(100% - 1.5rem))`)
  const handleRef = React.useRef<HTMLDivElement>(null)
  const press = React.useRef<Press | null>(null)
  const springNext = React.useRef(false)

  // The divider shows `position`. A press springs it there; drags, keys and the parent move it at once.
  React.useLayoutEffect(() => {
    const spring = springNext.current && !reduce
    springNext.current = false
    if (!spring) {
      shown.jump(position)
      return
    }
    const controls = animate(shown, position, SPRING)
    return () => controls.stop()
  }, [position, reduce, shown])

  function move(next: number, spring: boolean) {
    next = clamp(next)
    if (next === position) return
    springNext.current = spring
    // Render now rather than in a later task, so the divider keeps up with the pointer.
    flushSync(() => {
      if (positionProp === undefined) setInternal(next)
      onPositionChange?.(next)
    })
  }

  function percentAt(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    return ((event.clientX - box.left) / box.width) * 100
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    onPointerDown?.(event)
    if (event.defaultPrevented || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    // A touch may be the start of a scroll, so it waits to see which way it goes.
    const dragging = event.pointerType !== "touch"
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging }
    if (dragging) move(percentAt(event), true)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event)
    const current = press.current
    if (current?.id !== event.pointerId) return
    if (!current.dragging) {
      const sideways = Math.abs(event.clientX - current.x)
      if (sideways < SLOP || sideways < Math.abs(event.clientY - current.y)) return
      current.dragging = true
    }
    move(percentAt(event), false)
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    onPointerUp?.(event)
    const current = press.current
    if (current?.id !== event.pointerId) return
    press.current = null
    // A tap moves the divider like a click; a vertical swipe that did not scroll does not.
    if (!current.dragging && Math.abs(event.clientY - current.y) < SLOP) move(percentAt(event), true)
    // As with a native slider, the keys take over where the pointer left off.
    handleRef.current?.focus({ preventScroll: true })
  }

  function endPress(event: React.PointerEvent<HTMLDivElement>) {
    if (press.current?.id === event.pointerId) press.current = null
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 10 : 1
    const now = Math.round(position)
    const keys: Record<string, number> = {
      ArrowLeft: now - step,
      ArrowDown: now - step,
      ArrowRight: now + step,
      ArrowUp: now + step,
      PageDown: now - 10,
      PageUp: now + 10,
      Home: 0,
      End: 100,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    move(next, false)
  }

  const now = Math.round(position)
  const beforeName = typeof beforeLabel === "string" ? beforeLabel : "Before"
  const afterName = typeof afterLabel === "string" ? afterLabel : "After"

  return (
    <div
      data-slot="image-compare"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={(event) => {
        onPointerCancel?.(event)
        endPress(event)
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event)
        endPress(event)
      }}
      // Images and links start a native drag, which would take the pointer away.
      onDragStart={(event) => {
        onDragStart?.(event)
        event.preventDefault()
      }}
      className={cn(
        "relative isolate cursor-ew-resize touch-pan-y touch-pinch-zoom overflow-hidden rounded-2xl bg-muted select-none",
        className
      )}
      {...props}
    >
      <div data-slot="image-compare-before" className="absolute inset-0 isolate">
        {before}
        {beforeLabel ? <span className={cn(captionClass, "left-3")}>{beforeLabel}</span> : null}
      </div>
      <motion.div data-slot="image-compare-after" className="absolute inset-0 bg-inherit" style={{ clipPath }}>
        {after}
        {afterLabel ? <span className={cn(captionClass, "right-3")}>{afterLabel}</span> : null}
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-background shadow-[0_0_0_1px_color-mix(in_oklch,var(--foreground)_12%,transparent),0_0_8px_color-mix(in_oklch,var(--foreground)_30%,transparent)]"
        style={{ left: lineLeft }}
      />
      <motion.div
        ref={handleRef}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={now}
        aria-valuetext={`${beforeName} ${now}%, ${afterName} ${100 - now}%`}
        data-slot="image-compare-handle"
        onKeyDown={handleKeyDown}
        className="absolute top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-background text-foreground shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        style={{ left: handleLeft }}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-4">
          <path
            d="m9 7-5 5 5 5m6-10 5 5-5 5"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    </div>
  )
}
