"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

import { cn } from "@/lib/utils"

export interface WheelOption {
  value: string
  /** What the row shows. Defaults to the value. */
  label?: string
}

export interface WheelPickerProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  options: WheelOption[]
  /** The value it starts on. Defaults to the first option. */
  defaultValue?: string
  /** Controlled value. */
  value?: string
  /** Called with the new value once the wheel has come to rest. */
  onValueChange?: (value: string) => void
  /** What the wheel sets, such as "Hour". */
  "aria-label": string
  /** Set it to send the value with a form. */
  name?: string
}

/** The height of a row in px, and the angle it takes up on the wheel. */
const ROW = 40
const STEP = 20
/** The radius at which rows of that height and angle meet: ROW / 2 / tan(STEP / 2). */
const RADIUS = 113.4
/** How many rows Page Up and Page Down turn. */
const PAGE = 5

function Row({ index, position, children }: { index: number; position: MotionValue<number>; children: React.ReactNode }) {
  const away = useTransform(position, (at) => (index - at) * STEP)
  const transform = useTransform(away, (angle) => `rotateX(${-angle}deg) translateZ(${RADIUS}px)`)
  const opacity = useTransform(away, (angle) => Math.max(0, 1 - Math.abs(angle) / 75))
  const visibility = useTransform(away, (angle) => (Math.abs(angle) < 85 ? "visible" : "hidden"))
  return (
    <motion.div
      className="absolute inset-x-0 top-1/2 -mt-5 flex h-10 items-center justify-center px-3 whitespace-nowrap"
      style={{ transform, opacity, visibility }}
    >
      {children}
    </motion.div>
  )
}

/**
 * A wheel of options that spins. Flick it and it runs on, slows down and stops with one option in the
 * middle. Arrow keys, Home and End turn it too. Put several in a WheelPickerGroup for a date or a time.
 */
export function WheelPicker({
  options,
  defaultValue,
  value: valueProp,
  onValueChange,
  name,
  className,
  onKeyDown,
  ref,
  ...props
}: WheelPickerProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const [internal, setInternal] = React.useState(defaultValue ?? options[0]?.value)
  const value = valueProp ?? internal
  const index = Math.max(0, options.findIndex((option) => option.value === value))
  const last = options.length - 1
  const position = useMotionValue(index)
  const press = React.useRef<{ id: number; y: number; from: number; moved: boolean } | null>(null)
  /** Where the wheel is on its way to, so keys pressed quickly add up. */
  const heading = React.useRef(index)

  const clamp = (at: number) => Math.min(last, Math.max(0, at))

  function commit(at: number) {
    const next = options[at]?.value
    if (next === undefined || next === value) return
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
  }

  function turn(to: number, velocity = 0, settled: (at: number) => void = commit) {
    heading.current = to
    if (reduce) {
      position.jump(to)
      settled(to)
      return
    }
    // Critically damped, at the rate where the speed it has now runs out just as it arrives.
    const rate = Math.min(16, Math.max(5, velocity / (to - position.get()) || 14))
    animate(position, to, {
      type: "spring",
      stiffness: rate * rate,
      damping: 2 * rate,
      velocity,
      restDelta: 0.005,
      restSpeed: 0.05,
      onComplete: () => settled(to),
    })
  }

  // The latest turn for listeners that are only added once, and a value set from outside.
  const turnRef = React.useRef(turn)
  React.useEffect(() => {
    turnRef.current = turn
  })
  React.useEffect(() => {
    if (heading.current !== index && !press.current) turnRef.current(index)
  }, [index])

  React.useEffect(() => {
    const root = rootRef.current!
    let quiet: ReturnType<typeof setTimeout>
    // React listens for wheel passively, and this has to keep the page from scrolling along.
    function handleWheel(event: WheelEvent) {
      const at = position.get()
      if (!event.deltaY || event.ctrlKey) return
      // At either end the page takes over.
      if ((at <= 0 && event.deltaY < 0) || (at >= last && event.deltaY > 0)) return
      event.preventDefault()
      const rows = event.deltaMode === 1 ? event.deltaY / 3 : event.deltaY / ROW
      position.stop()
      position.set(Math.min(last, Math.max(0, at + rows)))
      clearTimeout(quiet)
      quiet = setTimeout(() => turnRef.current(Math.round(position.get())), 110)
    }
    root.addEventListener("wheel", handleWheel, { passive: false })
    return () => {
      clearTimeout(quiet)
      root.removeEventListener("wheel", handleWheel)
    }
  }, [last, position])

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    position.stop()
    press.current = { id: event.pointerId, y: event.clientY, from: position.get(), moved: false }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = press.current
    if (start?.id !== event.pointerId) return
    const pulled = start.y - event.clientY
    if (Math.abs(pulled) > 4) start.moved = true
    if (!start.moved) return
    const at = start.from + pulled / ROW
    // Past either end it gives a little, like a belt.
    const over = at - clamp(at)
    position.set(clamp(at) + over * 0.3)
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    const start = press.current
    if (start?.id !== event.pointerId) return
    press.current = null
    if (start.moved) {
      const velocity = event.type === "pointercancel" ? 0 : position.getVelocity()
      turn(clamp(Math.round(position.get() + velocity * 0.2)), velocity)
      return
    }
    // A press on a row brings it to the middle. The rows lie on a wheel, so the ones far out are close together.
    const box = event.currentTarget.getBoundingClientRect()
    const out = Math.max(-1, Math.min(1, (event.clientY - box.top - box.height / 2) / RADIUS))
    turn(clamp(Math.round(position.get() + (Math.asin(out) * 180) / Math.PI / STEP)))
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const to = {
      ArrowUp: heading.current - 1,
      ArrowDown: heading.current + 1,
      PageUp: heading.current - PAGE,
      PageDown: heading.current + PAGE,
      Home: 0,
      End: last,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    // Said at once, and only once: someone who cannot see the wheel should not wait for it.
    turn(clamp(to), 0, () => {})
    commit(clamp(to))
  }

  const chosen = options[index]

  return (
    <div
      ref={rootRef}
      role="spinbutton"
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={index}
      aria-valuetext={chosen?.label ?? chosen?.value}
      data-slot="wheel-picker"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className={cn(
        "group/wheel relative h-50 min-w-16 cursor-grab touch-none overflow-hidden text-lg tabular-nums outline-none select-none active:cursor-grabbing",
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        data-slot="wheel-picker-band"
        className="bg-muted group-focus-visible/wheel:ring-ring/60 pointer-events-none absolute inset-x-0 top-1/2 -mt-5 h-10 rounded-lg group-focus-visible/wheel:ring-[3px] group-focus-visible/wheel:ring-inset"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ perspective: 900 }}>
        <div className="absolute inset-0" style={{ transformStyle: "preserve-3d", transform: `translateZ(-${RADIUS}px)` }}>
          {options.map((option, i) => (
            <Row key={option.value} index={i} position={position}>
              {option.label ?? option.value}
            </Row>
          ))}
        </div>
      </div>
      {name ? <input type="hidden" name={name} value={value ?? ""} /> : null}
    </div>
  )
}

/** Wheels side by side that read as one, such as an hour and a minute. */
export function WheelPickerGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="wheel-picker-group"
      className={cn(
        "bg-card text-card-foreground flex w-fit items-center rounded-2xl border p-2 shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 [&>[data-slot=wheel-picker]]:flex-1",
        "[&>:not(:first-child)>[data-slot=wheel-picker-band]]:rounded-l-none [&>:not(:last-child)>[data-slot=wheel-picker-band]]:rounded-r-none",
        className
      )}
      {...props}
    />
  )
}
