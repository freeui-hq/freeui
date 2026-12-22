"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface SunSliderProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue"> {
  /** The scene by day. Usually a photo with object-cover, but any content works. */
  day: React.ReactNode
  /** The same scene at night, with the same framing. It fades in over the day as the sun goes down. */
  night: React.ReactNode
  /** The hour it starts at when uncontrolled, from min to max. Half past nine is 9.5. */
  defaultValue?: number
  /** Controlled hour. */
  value?: number
  /** Called as the sun moves, with fractions of an hour. */
  onValueChange?: (hour: number) => void
  /** The first hour, at the left edge. */
  min?: number
  /** The last hour, at the right edge. Past 24 runs into the next day. */
  max?: number
  /** The hours at which the sun crosses the horizon. */
  sunrise?: number
  sunset?: number
  /** Where the horizon is in the scene, in per cent from the top. */
  horizon?: number
  /** Turns an hour into the text on the label and for screen readers. */
  formatValue?: (hour: number) => string
}

type Press = { id: number; x: number; y: number; dragging: boolean }

const SPRING = { type: "spring", stiffness: 260, damping: 32 } as const
/** How far a touch moves, in px, before it counts as a swipe rather than a tap. */
const SLOP = 8
/** The sun and the moon at their highest, in per cent from the top. */
const NOON = 15
const MIDNIGHT = 19

const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

function clock(hour: number) {
  const minutes = Math.round(hour * 60) % (24 * 60)
  const h = Math.floor(minutes / 60)
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`
}

/**
 * A scene with the sun over it. Drag the sun along its arc and the day goes with it: the light warms
 * toward the horizon, the night version fades in, and the moon comes up in the sun's place. The sun
 * is a slider, so arrow keys, Page Up, Page Down, Home and End move it too.
 */
export function SunSlider({
  day,
  night,
  defaultValue = 14,
  value: valueProp,
  onValueChange,
  min = 6,
  max = 24,
  sunrise = 6,
  sunset = 18,
  horizon = 55,
  formatValue = clock,
  "aria-label": ariaLabel = "Time of day",
  className,
  ...props
}: SunSliderProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const value = Math.min(max, Math.max(min, valueProp ?? internal))
  const reduce = useReducedMotion()
  const shown = useMotionValue(value)
  const handleRef = React.useRef<HTMLDivElement>(null)
  const press = React.useRef<Press | null>(null)
  const springNext = React.useRef(false)

  const daylight = sunset - sunrise
  /** From -1 at midnight through 0 on the horizon to 1 at noon. */
  function altitude(hour: number) {
    const since = (((hour - sunrise) % 24) + 24) % 24
    return since <= daylight
      ? Math.sin((since / daylight) * Math.PI)
      : -Math.sin(((since - daylight) / (24 - daylight)) * Math.PI)
  }
  const across = (hour: number) => ((hour - min) / (max - min)) * 100
  function up(hour: number) {
    const a = altitude(hour)
    return horizon - (a >= 0 ? a * (horizon - NOON) : -a * (horizon - MIDNIGHT))
  }

  const left = useTransform(shown, (hour) => `clamp(1.75rem, ${across(hour)}%, calc(100% - 1.75rem))`)
  const top = useTransform(shown, (hour) => `${up(hour)}%`)
  const nightOpacity = useTransform(shown, (hour) => ease(0.35 - altitude(hour) * 2.6))
  const glowOpacity = useTransform(shown, (hour) => ease(1 - Math.abs(altitude(hour)) * 2) * 0.95)
  const glowAt = useTransform(
    shown,
    (hour) =>
      `radial-gradient(75% 90% at ${across(hour)}% ${horizon}%, oklch(from var(--primary) 0.8 0.15 62 / 0.85), oklch(from var(--primary) 0.65 0.16 35 / 0.35) 55%, transparent)`
  )
  const sunOpacity = useTransform(shown, (hour) => ease(altitude(hour) * 6 + 0.5))
  const moonOpacity = useTransform(sunOpacity, (sun) => 1 - sun)

  // The arc is drawn by the same sums that place the sun, so the two never part.
  const samples = 72
  const arc = Array.from({ length: samples + 1 }, (_, i) => {
    const hour = min + ((max - min) * i) / samples
    return `${i ? "L" : "M"}${across(hour).toFixed(2)} ${up(hour).toFixed(2)}`
  }).join("")

  React.useLayoutEffect(() => {
    const spring = springNext.current && !reduce
    springNext.current = false
    if (!spring) {
      shown.jump(value)
      return
    }
    const controls = animate(shown, value, SPRING)
    return () => controls.stop()
  }, [value, reduce, shown])

  function move(next: number, spring: boolean) {
    next = Math.min(max, Math.max(min, next))
    if (next === value) return
    springNext.current = spring
    // Render now rather than in a later task, so the sun keeps up with the pointer.
    flushSync(() => {
      if (valueProp === undefined) setInternal(next)
      onValueChange?.(next)
    })
  }

  function hourAt(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    return min + ((event.clientX - box.left) / box.width) * (max - min)
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    // A touch may be the start of a scroll, so it waits to see which way it goes.
    const dragging = event.pointerType !== "touch"
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging }
    if (dragging) move(hourAt(event), true)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const current = press.current
    if (current?.id !== event.pointerId) return
    if (!current.dragging) {
      const sideways = Math.abs(event.clientX - current.x)
      if (sideways < SLOP || sideways < Math.abs(event.clientY - current.y)) return
      current.dragging = true
    }
    move(hourAt(event), false)
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const current = press.current
    if (current?.id !== event.pointerId) return
    press.current = null
    if (!current.dragging && Math.abs(event.clientY - current.y) < SLOP) move(hourAt(event), true)
    // As with a native slider, the keys take over where the pointer left off.
    handleRef.current?.focus({ preventScroll: true })
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    // Keys go by quarters of an hour, from the nearest one.
    const now = Math.round(value * 4) / 4
    const step = event.shiftKey ? 1 : 0.25
    const keys: Record<string, number> = {
      ArrowLeft: now - step,
      ArrowDown: now - step,
      ArrowRight: now + step,
      ArrowUp: now + step,
      PageDown: now - 2,
      PageUp: now + 2,
      Home: min,
      End: max,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    move(next, false)
  }

  const text = formatValue(value)

  return (
    <div
      data-slot="sun-slider"
      data-night={altitude(value) < 0 ? "" : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        press.current = null
      }}
      // Images start a native drag, which would take the pointer away.
      onDragStart={(event) => event.preventDefault()}
      className={cn(
        "bg-muted relative isolate cursor-ew-resize touch-pan-y touch-pinch-zoom overflow-hidden rounded-2xl select-none",
        className
      )}
      {...props}
    >
      <div className="absolute inset-0">{day}</div>
      <motion.div aria-hidden className="absolute inset-0" style={{ opacity: nightOpacity }}>
        {night}
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{ opacity: glowOpacity, backgroundImage: glowAt }}
      />
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <path
          d={arc}
          stroke="white"
          strokeOpacity={0.65}
          strokeWidth={1.5}
          strokeDasharray="2 6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <motion.div
        ref={handleRef}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(value * 100) / 100}
        aria-valuetext={text}
        data-slot="sun-slider-handle"
        onKeyDown={handleKeyDown}
        className="focus-visible:ring-ring absolute size-11 -translate-1/2 cursor-grab rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:cursor-grabbing"
        style={{ left, top }}
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_40%_35%,white,oklch(from_var(--primary)_0.92_0.12_95)_45%,oklch(from_var(--primary)_0.82_0.17_75))] shadow-[0_0_28px_10px_oklch(from_var(--primary)_0.9_0.12_85/0.55)]"
          style={{ opacity: sunOpacity }}
        />
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_62%,rgb(0_0_0/0.12)_0_12%,transparent_13%),radial-gradient(circle_at_62%_35%,rgb(0_0_0/0.1)_0_9%,transparent_10%),radial-gradient(circle_at_66%_70%,rgb(0_0_0/0.08)_0_6%,transparent_7%),radial-gradient(circle_at_38%_32%,white,oklch(from_var(--primary)_0.86_0.02_h))] shadow-[0_0_24px_6px_rgb(255_255_255/0.28)]"
          style={{ opacity: moonOpacity }}
        />
      </motion.div>
      <span
        aria-hidden
        className="bg-background/85 text-foreground pointer-events-none absolute bottom-3 left-3 rounded-full px-2.5 py-1 text-xs font-medium tabular-nums shadow-xs"
      >
        {text}
      </span>
    </div>
  )
}
