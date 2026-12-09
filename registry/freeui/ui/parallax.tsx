"use client"

import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react"

import { cn } from "@/lib/utils"

const EASE = [0.22, 1, 0.36, 1] as const
/** For this long after the first scroll reading, the content glides to each new place. */
const SETTLE_MS = 600

export interface ParallaxProps extends React.ComponentProps<"div"> {
  /**
   * How far the content moves over its whole pass through the scrollport, as a share of its own
   * size, half of it each way from rest. Negative moves it the other way.
   */
  speed?: number
  /** The scroll direction to follow, which is also the way the content moves. */
  axis?: "y" | "x"
  /** A scrolling element to follow instead of the page. It needs a position, such as relative. */
  container?: React.RefObject<HTMLElement | null>
}

/**
 * Moves its content at a different pace from the scroll, so it seems nearer or farther than the
 * page. The content rests where the layout put it when the box is centred in the scrollport.
 * The box itself never moves, so it can clip the content with overflow-hidden.
 */
export function Parallax({
  speed = 0.2,
  axis = "y",
  container,
  className,
  children,
  ref,
  ...props
}: ParallaxProps) {
  const box = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => box.current!, [])
  const reduce = useReducedMotion()
  const { scrollXProgress, scrollYProgress } = useScroll({
    target: box,
    container,
    offset: ["start end", "end start"],
  })
  // At rest until the first scroll reading, so the server's frame matches the first client render.
  // The page may have loaded part-way down, so from that reading the content glides into place for
  // a moment instead of jumping, then follows the scroll exactly. Under reduced motion it stays at rest.
  const shift = useMotionValue("0%")
  const firstReading = React.useRef<number | null>(null)
  useMotionValueEvent(axis === "x" ? scrollXProgress : scrollYProgress, "change", (progress) => {
    if (reduce) return
    const place = `${(progress - 0.5) * speed * 100}%`
    const now = performance.now()
    firstReading.current ??= now
    if (now - firstReading.current < SETTLE_MS) {
      animate(shift, place, { duration: 0.5, ease: EASE })
    } else {
      shift.stop()
      shift.set(place)
    }
  })

  return (
    <div ref={box} data-slot="parallax" className={cn(className)} {...props}>
      <motion.div
        className="relative size-full will-change-transform"
        style={axis === "x" ? { x: shift } : { y: shift }}
      >
        {children}
      </motion.div>
    </div>
  )
}
