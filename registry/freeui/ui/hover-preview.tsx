"use client"

import * as React from "react"
import { motion, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react"

import { cn } from "@/lib/utils"

export interface HoverPreviewItem {
  /** The link text. */
  title: string
  href: string
  /** The picture that floats beside the pointer, such as "/images/covers/ferns.webp". */
  image: string
  /** A short second line or column, such as a date or a category. */
  meta?: string
}

export interface HoverPreviewProps extends Omit<React.ComponentProps<"div">, "children"> {
  items: HoverPreviewItem[]
  /** Classes for the floating picture, such as w-56 to make it larger. */
  previewClassName?: string
}

// The picture trails the pointer a little, and leans with how fast it moves.
const FOLLOW = { stiffness: 300, damping: 30, mass: 0.5 }
const TILT = { stiffness: 400, damping: 32 }
const EASE = [0.22, 1, 0.36, 1] as const
const GAP = 20

/**
 * A list of links where pointing at one, or tabbing to it, shows its picture floating beside it.
 * The picture follows the mouse and leans with its speed. Touch and screen readers get the plain list of links.
 */
export function HoverPreview({
  items,
  previewClassName,
  className,
  onPointerLeave,
  ref,
  ...props
}: HoverPreviewProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const frameRef = React.useRef<HTMLDivElement>(null)
  const placedRef = React.useRef(false)
  const [active, setActive] = React.useState<number | null>(null)

  const x = useSpring(0, FOLLOW)
  const y = useSpring(0, FOLLOW)
  const velocity = useVelocity(x)
  const lean = useSpring(
    useTransform(velocity, [-1600, 0, 1600], [-10, 0, 10], { clamp: true }),
    TILT
  )

  /** Moves the picture's top-left corner to a point in the list's box, kept inside the list. */
  function place(left: number, top: number) {
    const root = rootRef.current
    const frame = frameRef.current
    if (!root || !frame) return
    const maxX = Math.max(0, root.clientWidth - frame.offsetWidth)
    const maxY = Math.max(0, root.clientHeight - frame.offsetHeight)
    const nextX = Math.min(Math.max(left, 0), maxX)
    const nextY = Math.min(Math.max(top, 0), maxY)
    if (reduce || !placedRef.current) {
      x.jump(nextX)
      y.jump(nextY)
    } else {
      x.set(nextX)
      y.set(nextY)
    }
    placedRef.current = true
  }

  function follow(event: React.PointerEvent, index: number) {
    if (event.pointerType !== "mouse") return
    const rect = rootRef.current?.getBoundingClientRect()
    if (!rect) return
    place(
      event.clientX - rect.left + GAP,
      event.clientY - rect.top - (frameRef.current?.offsetHeight ?? 0) / 2
    )
    setActive(index)
  }

  function focusItem(event: React.FocusEvent<HTMLAnchorElement>, index: number) {
    // Only keyboard focus: a tap also focuses the link, and touch gets no picture.
    if (!event.currentTarget.matches(":focus-visible")) return
    const root = rootRef.current
    const frame = frameRef.current
    if (!root || !frame) return
    const rootRect = root.getBoundingClientRect()
    const rect = event.currentTarget.getBoundingClientRect()
    placedRef.current = false
    // At the far end of the row, just below it, or above it when the list ends too soon; never over the link itself.
    const below = rect.bottom - rootRect.top + 8
    const above = rect.top - rootRect.top - frame.offsetHeight - 8
    place(
      rect.right - rootRect.left - frame.offsetWidth,
      below + frame.offsetHeight <= root.clientHeight || above < 0 ? below : above
    )
    setActive(index)
  }

  function leave() {
    placedRef.current = false
    setActive(null)
  }

  const current = active === null ? null : items[active]

  return (
    <div
      ref={rootRef}
      data-slot="hover-preview"
      className={cn("relative", className)}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (event.pointerType === "mouse") leave()
      }}
      {...props}
    >
      <ul className="flex flex-col">
        {items.map((item, index) => (
          <li key={`${index}-${item.href}`} className="border-border border-b last:border-b-0">
            <a
              href={item.href}
              data-active={active === index ? "" : undefined}
              className={cn(
                "flex items-baseline justify-between gap-4 rounded-md px-2 py-3 outline-none",
                "focus-visible:ring-ring/50 transition-colors duration-200 focus-visible:ring-[3px]",
                active !== null && active !== index ? "text-muted-foreground" : "text-foreground"
              )}
              onPointerEnter={(event) => follow(event, index)}
              onPointerMove={(event) => follow(event, index)}
              onFocus={(event) => focusItem(event, index)}
              onBlur={leave}
            >
              <span className="min-w-0 font-medium text-pretty">{item.title}</span>
              {item.meta ? (
                <span className="text-muted-foreground shrink-0 text-sm">{item.meta}</span>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
      <motion.div
        ref={frameRef}
        aria-hidden
        className={cn(
          "bg-muted pointer-events-none absolute top-0 left-0 z-10 aspect-[4/3] w-40 overflow-hidden rounded-xl border shadow-lg sm:w-48",
          previewClassName
        )}
        style={{ x, y, rotate: reduce ? 0 : lean }}
        initial={false}
        animate={current ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
        transition={
          reduce ? { duration: 0.15, scale: { duration: 0 } } : { duration: 0.35, ease: EASE }
        }
      >
        {items.map((item, index) => (
          <div
            key={`${index}-${item.href}`}
            className={cn(
              "absolute inset-0 bg-cover bg-center transition-opacity duration-200 motion-reduce:transition-none",
              active === index ? "opacity-100" : "opacity-0"
            )}
            style={{ backgroundImage: `url("${item.image}")` }}
          />
        ))}
      </motion.div>
    </div>
  )
}
