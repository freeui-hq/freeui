"use client"

import * as React from "react"
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from "motion/react"

import { cn } from "@/lib/utils"

export interface VelocityMarqueeProps extends React.ComponentProps<"div"> {
  /** Pixels per second the row drifts while the page is still. */
  speed?: number
  /** Drift to the right instead of the left. Scrolling down then speeds it to the right. */
  reverse?: boolean
  /**
   * Pixels per second added for every pixel per second of scrolling. Scrolling down speeds the row
   * up, scrolling up slows it and then turns it around.
   */
  sensitivity?: number
  /** A scrolling element to follow instead of the page. */
  container?: React.RefObject<HTMLElement | null>
  /** How many copies of the children to render. Raise it when the content is shorter than the row. */
  repeat?: number
  /** Space between items, as any CSS length. */
  gap?: string
  /** Fade the leading and trailing edges into the background. */
  fade?: boolean
}

// Soft enough that a flick of the wheel swells and fades rather than jolting the row.
const SETTLE = { stiffness: 120, damping: 30 }

/**
 * A marquee row whose pace follows the scroll: faster as the page scrolls down, backwards as it
 * scrolls up quickly, and back to a steady drift when the scrolling stops.
 */
export function VelocityMarquee({
  speed = 40,
  reverse = false,
  sensitivity = 0.15,
  container,
  repeat = 4,
  gap = "2rem",
  fade = true,
  className,
  style,
  children,
  ref,
  ...props
}: VelocityMarqueeProps) {
  const reduce = useReducedMotion()
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const copy = React.useRef<HTMLDivElement>(null)
  // Off-screen rows skip their frames.
  const inView = useInView(root)
  const { scrollY } = useScroll({ container })
  const velocity = useSpring(useVelocity(scrollY), SETTLE)
  const x = useMotionValue(0)
  const travelled = React.useRef(0)

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return
    // Held still while something in it has focus, so a link stays where people can read it.
    const box = root.current
    if (box && (box.contains(document.activeElement) || box.matches(":hover"))) return
    const width = copy.current?.offsetWidth ?? 0
    if (!width) return
    // Capped so a hard fling never turns the row into a blur.
    const limit = Math.max(Math.abs(speed) * 8, 400)
    const pace = Math.min(limit, Math.max(-limit, speed + velocity.get() * sensitivity))
    const step = (pace * Math.min(delta, 100)) / 1000
    travelled.current = (travelled.current + (reverse ? -step : step)) % width
    // Kept in (-width, 0], so a copy always waits off the right edge to slide in.
    x.set(-((travelled.current + width) % width))
  })

  React.useEffect(() => {
    if (!reduce) return
    travelled.current = 0
    x.set(0)
  }, [reduce, x])

  return (
    <div
      ref={root}
      data-slot="velocity-marquee"
      className={cn(
        "flex overflow-hidden",
        fade && "[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]",
        className
      )}
      style={{ "--fui-gap": gap, ...style } as React.CSSProperties}
      {...props}
    >
      <motion.div className="flex w-max shrink-0" style={{ x }}>
        {Array.from({ length: repeat }, (_, i) => (
          <div
            key={i}
            ref={i === 0 ? copy : undefined}
            aria-hidden={i > 0 || undefined}
            inert={i > 0 || undefined}
            className="flex shrink-0 items-center [gap:var(--fui-gap)] [padding-inline-end:var(--fui-gap)]"
          >
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  )
}
