"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface PeelStickerProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The face of the sticker. It covers the content, so give it a background. */
  sticker: React.ReactNode
  /** What is under the sticker. It sets the size, and cannot be reached until the sticker is off. */
  children: React.ReactNode
  /** What the corner's button says to screen readers. */
  peelLabel?: string
  /** Whether the sticker starts off. */
  defaultPeeled?: boolean
  /** Controlled state. Setting it back to false sticks the sticker on again. */
  peeled?: boolean
  /** Called with true once the sticker has come off. */
  onPeeledChange?: (peeled: boolean) => void
}

type Point = { x: number; y: number }

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** How far the corner is folded in, in px along each side: at rest, and under the pointer. */
const REST = 24
const LIFTED = 38
/** The share of the sticker that has to be folded over for it to come off when let go. */
const ENOUGH = 0.3
const FLICK = 700
/** How far a press moves, in px, before it is a drag rather than a click. */
const SLOP = 5

/** The part of a polygon on one side of the line of points p where p · n = k. */
function cut(polygon: Point[], n: Point, k: number, side: 1 | -1) {
  const out: Point[] = []
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length]!
    const da = (a.x * n.x + a.y * n.y - k) * side
    const db = (b.x * n.x + b.y * n.y - k) * side
    if (da >= 0) out.push(a)
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db)
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  })
  return out
}

const toClip = (points: Point[]) =>
  points.length < 3
    ? "polygon(0 0, 0 0, 0 0)"
    : `polygon(${points.map((p) => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(", ")})`

/**
 * Folds a w by h sheet so that its bottom right corner lands dx in and dy up. The crease is halfway
 * between the corner and where it lands, and what is past the crease is mirrored over it.
 */
function fold(w: number, h: number, dx: number, dy: number) {
  const length = Math.hypot(dx, dy)
  if (!w || !h || length < 0.5) return null
  const n = { x: -dx / length, y: -dy / length }
  const k = w * n.x + h * n.y + length / 2
  const sheet = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ]
  // Shading runs from the crease to the corner. CSS measures a gradient from one end of a line
  // through the middle of the box, so the crease has to be placed along that line.
  const away = { x: -n.x, y: -n.y }
  const angle = Math.atan2(away.x, -away.y)
  const line = Math.abs(w * Math.sin(angle)) + Math.abs(h * Math.cos(angle))
  const crease = line / 2 + (-k - (w / 2) * away.x - (h / 2) * away.y)
  const at = (share: number) => `${(crease + (length / 2) * share).toFixed(1)}px`
  return {
    front: toClip(cut(sheet, n, k, 1)),
    back: toClip(cut(sheet, n, k, -1)),
    mirror: `matrix(${1 - 2 * n.x * n.x}, ${-2 * n.x * n.y}, ${-2 * n.x * n.y}, ${1 - 2 * n.y * n.y}, ${2 * k * n.x}, ${2 * k * n.y})`,
    shade: `linear-gradient(${angle}rad, rgb(0 0 0 / 0.22) ${at(0)}, rgb(0 0 0 / 0.04) ${at(0.3)}, rgb(255 255 255 / 0.35) ${at(0.5)}, rgb(0 0 0 / 0.05) ${at(1)})`,
  }
}

/** How far the corner has to travel, in the direction it is going, for the whole sheet to be folded over. */
function whole(w: number, h: number, dx: number, dy: number) {
  const length = Math.hypot(dx, dy) || 1
  return 2 * ((w * dx) / length + (h * dy) / length)
}

/**
 * A sticker over some content, with a corner to take hold of. Drag the corner and the sticker folds
 * back along a real crease to show what is under it; far enough and it comes off, short of that it
 * lies down again. A click on the corner, or Enter, takes it off in one go.
 */
export function PeelSticker({
  sticker,
  children,
  peelLabel = "Peel off the sticker",
  defaultPeeled = false,
  peeled: peeledProp,
  onPeeledChange,
  className,
  ...props
}: PeelStickerProps) {
  const [internal, setInternal] = React.useState(defaultPeeled)
  const peeled = peeledProp ?? internal
  // A sticker that was off comes back on with the peel in reverse; the first one is simply there.
  const [wasOff, setWasOff] = React.useState(peeled)
  if (peeled && !wasOff) setWasOff(true)
  const contentRef = React.useRef<HTMLDivElement>(null)

  function handlePeeled(hadFocus: boolean) {
    if (peeledProp === undefined) setInternal(true)
    onPeeledChange?.(true)
    // The button goes with the sticker, so what it uncovered takes the focus it had.
    if (hadFocus) requestAnimationFrame(() => contentRef.current?.focus({ preventScroll: true }))
  }

  return (
    <div
      data-slot="peel-sticker"
      data-state={peeled ? "peeled" : "stuck"}
      className={cn("relative isolate w-fit rounded-2xl", className)}
      {...props}
    >
      <div
        ref={contentRef}
        data-slot="peel-sticker-content"
        tabIndex={-1}
        inert={!peeled}
        className="size-full rounded-[inherit] outline-none"
      >
        {children}
      </div>
      {peeled ? null : (
        <Sheet label={peelLabel} returning={wasOff} onPeeled={handlePeeled}>
          {sticker}
        </Sheet>
      )}
    </div>
  )
}

function Sheet({
  label,
  returning,
  onPeeled,
  children,
}: {
  label: string
  returning: boolean
  onPeeled: (hadFocus: boolean) => void
  children: React.ReactNode
}) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const w = useMotionValue(0)
  const h = useMotionValue(0)
  // Where the corner is, measured in from its place on the sheet.
  const dx = useMotionValue(0)
  const dy = useMotionValue(0)
  const opacity = useMotionValue(returning ? 0 : 1)
  const press = React.useRef<{ id: number; x: number; y: number; dx: number; dy: number } | null>(null)
  const dragged = React.useRef(false)
  const leaving = React.useRef(false)
  const stopRef = React.useRef<() => void>(() => {})

  const shape = useTransform(() => fold(w.get(), h.get(), dx.get(), dy.get()))
  const front = useTransform(() => shape.get()?.front ?? "none")
  const back = useTransform(() => shape.get()?.back ?? "polygon(0 0, 0 0, 0 0)")
  const mirror = useTransform(() => shape.get()?.mirror ?? "none")
  const shade = useTransform(() => shape.get()?.shade ?? "none")

  const settle = React.useCallback(
    (to: number) => {
      stopRef.current()
      if (reduce) {
        dx.jump(to)
        dy.jump(to)
        return
      }
      const runs = [animate(dx, to, SPRING), animate(dy, to, SPRING)]
      stopRef.current = () => runs.forEach((run) => run.stop())
    },
    [dx, dy, reduce]
  )

  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => {
      w.set(element.offsetWidth)
      h.set(element.offsetHeight)
    }
    measure()
    if (returning && !reduce) {
      const far = whole(w.get(), h.get(), 1, 1) / Math.SQRT2
      dx.jump(far)
      dy.jump(far)
      const run = animate(1, 0, {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (left) => {
          dx.set(REST + (far - REST) * left)
          dy.set(REST + (far - REST) * left)
          opacity.set(Math.min(1, (1 - left) * 4))
        },
      })
      stopRef.current = () => {
        run.stop()
        opacity.set(1)
      }
    } else {
      opacity.set(1)
      settle(REST)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => {
      observer.disconnect()
      stopRef.current()
    }
  }, [dx, dy, h, opacity, reduce, returning, settle, w])

  function peel() {
    if (leaving.current) return
    leaving.current = true
    stopRef.current()
    const from = { x: Math.max(dx.get(), 1), y: Math.max(dy.get(), 1) }
    const length = Math.hypot(from.x, from.y)
    const far = whole(w.get(), h.get(), from.x, from.y) * 1.02
    const done = () => onPeeled(document.activeElement === buttonRef.current)
    if (reduce) {
      const run = animate(opacity, 0, { duration: 0.15, onComplete: done })
      stopRef.current = () => run.stop()
      return
    }
    const run = animate(length, far, {
      duration: 0.2 + 0.4 * Math.max(0, 1 - length / far),
      ease: [0.4, 0, 0.4, 1],
      onUpdate: (now) => {
        dx.set((from.x / length) * now)
        dy.set((from.y / length) * now)
        opacity.set(Math.min(1, ((far - now) / (far - Math.min(length, far * 0.7))) * 1.6))
      },
      onComplete: done,
    })
    stopRef.current = () => run.stop()
  }

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    dragged.current = false
    if (leaving.current || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    stopRef.current()
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: dx.get(), dy: dy.get() }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const start = press.current
    if (start?.id !== event.pointerId) return
    const x = start.x - event.clientX
    const y = start.y - event.clientY
    if (!dragged.current && Math.hypot(x, y) < SLOP) return
    dragged.current = true
    // The corner only folds inward: pulled past its own place it would turn the sheet inside out.
    dx.set(Math.max(2, start.dx + x))
    dy.set(Math.max(2, start.dy + y))
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLButtonElement>) {
    if (press.current?.id !== event.pointerId) return
    press.current = null
    if (!dragged.current) return
    const x = dx.get()
    const y = dy.get()
    const folded = Math.hypot(x, y) / whole(w.get(), h.get(), x, y)
    const speed = (dx.getVelocity() * x + dy.getVelocity() * y) / Math.hypot(x, y)
    const off = event.type === "pointerup" && (folded > ENOUGH || (speed > FLICK && folded > 0.15))
    if (off) peel()
    else settle(REST)
  }

  return (
    <motion.div
      ref={ref}
      data-slot="peel-sticker-sheet"
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
    >
      <motion.div className="absolute inset-0 rounded-[inherit]" style={{ clipPath: front }}>
        <div className="size-full overflow-hidden rounded-[inherit]">{children}</div>
      </motion.div>
      {/* The mirrored sheet is a whole sheet, most of it cut away, and its hidden part would still widen
          the page. It only ever lands up and to the left, so everything else is clipped here. */}
      <div aria-hidden className="absolute right-0 bottom-0 -top-[150%] -left-[150%] overflow-clip rounded-[inherit]">
        <motion.div
          className="absolute right-0 bottom-0 rounded-[inherit] drop-shadow-[-3px_4px_6px_rgb(0_0_0/0.22)]"
          style={{ width: w, height: h }}
        >
          <motion.div
            className="absolute inset-0 origin-top-left rounded-[inherit]"
            style={{ clipPath: back, transform: mirror }}
          >
            <div className="size-full overflow-hidden rounded-[inherit] bg-[color-mix(in_oklab,var(--card)_90%,var(--foreground))] dark:bg-[color-mix(in_oklab,var(--card)_72%,var(--foreground))]">
              <motion.div className="size-full" style={{ backgroundImage: shade }} />
            </div>
          </motion.div>
        </motion.div>
      </div>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" && !press.current && !leaving.current) settle(LIFTED)
        }}
        onPointerLeave={() => {
          if (!press.current && !leaving.current) settle(REST)
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={() => {
          if (!dragged.current) peel()
          dragged.current = false
        }}
        className="focus-visible:ring-ring/50 pointer-events-auto absolute right-0 bottom-0 size-16 max-h-full max-w-full cursor-grab touch-none rounded-[inherit] outline-none select-none focus-visible:ring-[3px] active:cursor-grabbing"
      />
    </motion.div>
  )
}
