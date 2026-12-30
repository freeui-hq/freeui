"use client"

import * as React from "react"
import { useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface PileItem {
  id: string
  content: React.ReactNode
  /** Classes for this tag, such as a colour of its own. */
  className?: string
}

export interface TagPileProps extends Omit<React.ComponentProps<"ul">, "children"> {
  items: PileItem[]
  /** Classes for every tag. */
  itemClassName?: string
  /** How long the tags stand in rows, in ms, before they fall. */
  delay?: number
}

/**
 * A tag is a rod with round ends: two points a fixed distance apart, and a radius around the line
 * between them. Each point keeps where it was a step ago, and the difference is its speed.
 */
interface Rod {
  element: HTMLElement
  width: number
  height: number
  radius: number
  length: number
  ax: number
  ay: number
  bx: number
  by: number
  oldAx: number
  oldAy: number
  oldBx: number
  oldBy: number
  /** The spot it has to stay near to count as still. */
  restAx: number
  restAy: number
  restBx: number
  restBy: number
  /** Steps left before it lets go. */
  wait: number
  touching: boolean
  /** Whether its words are turned round, so they are never upside down. */
  turned: boolean
}

/** Steps per second, and how often each step settles what overlaps. */
const RATE = 120
const PASSES = 6
/** In px per step: the pull of gravity, and the most a tag can move, so none jumps through another. */
const GRAVITY = 0.17
const LIMIT = 14
/**
 * Once every tag has stayed within this many px of one spot for half a second, the pile is at rest and
 * the work stops. Its speed would not do: tags wedged together can tremble unseen for good.
 */
const STILL = 0.6

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Pushes two rods apart where they are closest, each at the spot that was hit, so they turn. */
function separate(p: Rod, q: Rod) {
  const px = p.bx - p.ax
  const py = p.by - p.ay
  const qx = q.bx - q.ax
  const qy = q.by - q.ay
  const rx = p.ax - q.ax
  const ry = p.ay - q.ay
  const pp = px * px + py * py
  const qq = qx * qx + qy * qy
  const pq = px * qx + py * qy
  const pr = px * rx + py * ry
  const qr = qx * rx + qy * ry
  const flat = pp * qq - pq * pq
  let s = flat > 1e-6 ? clamp((pq * qr - pr * qq) / flat, 0, 1) : 0.5
  let t = (pq * s + qr) / qq
  if (t < 0 || t > 1) {
    t = clamp(t, 0, 1)
    s = clamp((pq * t - pr) / pp, 0, 1)
  }
  let dx = p.ax + px * s - q.ax - qx * t
  let dy = p.ay + py * s - q.ay - qy * t
  let distance = Math.hypot(dx, dy)
  const apart = p.radius + q.radius
  if (distance >= apart) return
  if (distance < 1e-3) {
    dx = 0
    dy = -1
    distance = 1
  }
  p.touching = q.touching = true
  const share = (1 - s) ** 2 + s ** 2 + (1 - t) ** 2 + t ** 2
  const push = (apart - distance) / share / distance
  p.ax += dx * push * (1 - s)
  p.ay += dy * push * (1 - s)
  p.bx += dx * push * s
  p.by += dy * push * s
  q.ax -= dx * push * (1 - t)
  q.ay -= dy * push * (1 - t)
  q.bx -= dx * push * t
  q.by -= dy * push * t
}

function hold(rod: Rod, width: number, height: number) {
  const dx = rod.bx - rod.ax
  const dy = rod.by - rod.ay
  const distance = Math.hypot(dx, dy) || 1
  const fix = (distance - rod.length) / distance / 2
  rod.ax += dx * fix
  rod.ay += dy * fix
  rod.bx -= dx * fix
  rod.by -= dy * fix
  const { radius } = rod
  const floor = height - radius
  if (rod.ay > floor || rod.by > floor) rod.touching = true
  rod.ax = clamp(rod.ax, radius, width - radius)
  rod.bx = clamp(rod.bx, radius, width - radius)
  rod.ay = clamp(rod.ay, radius, floor)
  rod.by = clamp(rod.by, radius, floor)
}

/**
 * Tags that stand in rows until they are seen, then fall into a pile that can be picked up and thrown
 * about. They are a plain list underneath, and stay in their rows when motion is reduced.
 */
export function TagPile({ items, itemClassName, delay = 500, className, ref, ...props }: TagPileProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLUListElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const inView = useInView(rootRef, { once: true, amount: 0.5 })
  const ids = items.map((item) => item.id).join("\n")

  React.useEffect(() => {
    const root = rootRef.current
    if (!root || !inView || reduce) return

    let width = root.clientWidth
    let height = root.clientHeight
    const rods = Array.from(root.children as HTMLCollectionOf<HTMLElement>, (element, i): Rod => {
      const w = element.offsetWidth
      const h = element.offsetHeight
      const radius = Math.min(w, h) / 2
      const ax = element.offsetLeft + radius
      const bx = element.offsetLeft + w - radius
      const y = element.offsetTop + h / 2
      // A nudge at one end, or every tag would land flat.
      const nudge = ((i % 3) - 1) * 0.6
      return {
        element, width: w, height: h, radius, length: Math.max(1, bx - ax),
        ax, ay: y, bx, by: y, oldAx: ax, oldAy: y - nudge, oldBx: bx, oldBy: y + nudge,
        restAx: ax, restAy: y, restBx: bx, restBy: y,
        wait: Math.round((delay / 1000) * RATE) + ((i * 7) % 11) * 5,
        touching: false,
        turned: false,
      }
    })

    let grab: { rod: Rod; id: number; at: number; x: number; y: number } | null = null
    let frame = 0
    let before = 0
    let owed = 0
    let still = 0

    function draw() {
      for (const rod of rods) {
        const x = (rod.ax + rod.bx - rod.width) / 2
        const y = (rod.ay + rod.by - rod.height) / 2
        // The ends are alike, so turning a tag right round changes only its words. It takes a little
        // more than upright to do it, or a tag standing on end would flicker.
        const lean = (rod.bx - rod.ax) / rod.length
        if (rod.turned ? lean > 0.2 : lean < -0.2) rod.turned = !rod.turned
        const turn = Math.atan2(rod.by - rod.ay, rod.bx - rod.ax) + (rod.turned ? Math.PI : 0)
        rod.element.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${turn.toFixed(4)}rad)`
      }
    }

    function step() {
      for (const rod of rods) {
        if (rod.wait > 0) {
          rod.wait--
          continue
        }
        // Whatever is touched rubs, which is what brings a pile to rest.
        const keep = rod.touching ? 0.965 : 0.998
        const ax = clamp((rod.ax - rod.oldAx) * keep, -LIMIT, LIMIT)
        const ay = clamp((rod.ay - rod.oldAy) * keep, -LIMIT, LIMIT)
        const bx = clamp((rod.bx - rod.oldBx) * keep, -LIMIT, LIMIT)
        const by = clamp((rod.by - rod.oldBy) * keep, -LIMIT, LIMIT)
        rod.oldAx = rod.ax
        rod.oldAy = rod.ay
        rod.oldBx = rod.bx
        rod.oldBy = rod.by
        rod.ax += ax
        rod.ay += ay + GRAVITY
        rod.bx += bx
        rod.by += by + GRAVITY
        rod.touching = false
      }
      if (grab) {
        const { rod, at } = grab
        const share = (1 - at) ** 2 + at ** 2
        const dx = clamp((grab.x - rod.ax - (rod.bx - rod.ax) * at) * 0.3, -LIMIT, LIMIT) / share
        const dy = clamp((grab.y - rod.ay - (rod.by - rod.ay) * at) * 0.3, -LIMIT, LIMIT) / share
        rod.ax += dx * (1 - at)
        rod.ay += dy * (1 - at)
        rod.bx += dx * at
        rod.by += dy * at
        // Held between fingers, it swings only a little.
        rod.touching = true
      }
      const loose = rods.filter((rod) => rod.wait <= 0)
      for (let pass = 0; pass < PASSES; pass++) {
        for (let i = 0; i < loose.length; i++) {
          for (let j = i + 1; j < loose.length; j++) separate(loose[i]!, loose[j]!)
        }
        for (const rod of loose) hold(rod, width, height)
      }
      const moved = rods.some(
        (rod) => Math.hypot(rod.ax - rod.restAx, rod.ay - rod.restAy) > STILL || Math.hypot(rod.bx - rod.restBx, rod.by - rod.restBy) > STILL
      )
      still = moved || grab || loose.length < rods.length ? 0 : still + 1
      if (still) return
      for (const rod of rods) {
        rod.restAx = rod.ax
        rod.restAy = rod.ay
        rod.restBx = rod.bx
        rod.restBy = rod.by
      }
    }

    function tick(now: number) {
      // A tab that was away owes no more than a few steps.
      owed = Math.min(owed + (now - before) / 1000, 0.05)
      before = now
      while (owed >= 1 / RATE) {
        step()
        owed -= 1 / RATE
      }
      draw()
      frame = still > RATE / 2 ? 0 : requestAnimationFrame(tick)
    }

    function wake() {
      still = 0
      if (frame) return
      before = performance.now()
      frame = requestAnimationFrame(tick)
    }

    function place(event: PointerEvent) {
      const box = root!.getBoundingClientRect()
      return { x: event.clientX - box.left - root!.clientLeft, y: event.clientY - box.top - root!.clientTop }
    }

    function handleDown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return
      const rod = rods.find((each) => each.element.contains(event.target as Node))
      if (!rod) return
      const { x, y } = place(event)
      const dx = rod.bx - rod.ax
      const dy = rod.by - rod.ay
      const at = clamp(((x - rod.ax) * dx + (y - rod.ay) * dy) / (dx * dx + dy * dy), 0, 1)
      grab = { rod, id: event.pointerId, at, x, y }
      rod.wait = 0
      root!.setPointerCapture(event.pointerId)
      wake()
    }

    function handleMove(event: PointerEvent) {
      if (grab?.id !== event.pointerId) return
      Object.assign(grab, place(event))
    }

    function handleUp(event: PointerEvent) {
      if (grab?.id === event.pointerId) grab = null
    }

    // From here on the tags are placed by the sums above, not by the row they stood in.
    for (const { element } of rods) {
      Object.assign(element.style, { position: "absolute", left: "0", top: "0", margin: "0" })
    }
    draw()
    wake()

    const resize = new ResizeObserver(() => {
      if (root.clientWidth === width && root.clientHeight === height) return
      width = root.clientWidth
      height = root.clientHeight
      wake()
    })
    resize.observe(root)
    root.addEventListener("pointerdown", handleDown)
    root.addEventListener("pointermove", handleMove)
    root.addEventListener("pointerup", handleUp)
    root.addEventListener("pointercancel", handleUp)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      root.removeEventListener("pointerdown", handleDown)
      root.removeEventListener("pointermove", handleMove)
      root.removeEventListener("pointerup", handleUp)
      root.removeEventListener("pointercancel", handleUp)
      for (const { element } of rods) {
        Object.assign(element.style, { position: "", left: "", top: "", margin: "", transform: "" })
      }
    }
  }, [ids, inView, reduce, delay])

  return (
    <ul
      ref={rootRef}
      data-slot="tag-pile"
      className={cn("relative flex h-80 w-full list-none flex-wrap content-start justify-center gap-2 overflow-hidden", className)}
      {...props}
    >
      {items.map((item) => (
        <li
          key={item.id}
          className={cn(
            "bg-card text-card-foreground flex h-11 max-w-full items-center rounded-full border px-5 text-base font-medium whitespace-nowrap select-none",
            "motion-safe:cursor-grab motion-safe:touch-none motion-safe:active:cursor-grabbing",
            itemClassName,
            item.className
          )}
        >
          {item.content}
        </li>
      ))}
    </ul>
  )
}
