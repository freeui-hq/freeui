"use client"

import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type UseScrollOptions,
} from "motion/react"

import { cn } from "@/lib/utils"

const EASE = [0.22, 1, 0.36, 1] as const
/** For this long after the first scroll reading, the panel glides to each new size. */
const SETTLE_MS = 600

export interface ScrollScaleProps extends React.ComponentProps<"div"> {
  /** The panel's size at the start, as a share of its full size. */
  from?: number
  /** Corner radius at the start, in px. The corners square off as the panel reaches full size. */
  radius?: number
  /**
   * When the growth starts and ends, as Motion scroll offsets. The default starts as the panel's
   * top enters at the bottom of the scrollport and ends when its centre reaches the centre.
   */
  offset?: UseScrollOptions["offset"]
  /** A scrolling element to follow instead of the page. It needs a position, such as relative. */
  container?: React.RefObject<HTMLElement | null>
}

/**
 * A panel that grows from an inset, rounded card to its full width with square corners as it
 * scrolls toward the middle of the scrollport. The box keeps its full size in the layout, so
 * nothing around it moves.
 */
export function ScrollScale({
  from = 0.86,
  radius = 24,
  offset = ["start end", "center center"],
  container,
  className,
  children,
  ref,
  ...props
}: ScrollScaleProps) {
  const box = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => box.current!, [])
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: box, container, offset })

  // 0 is the inset start, 1 full size. It stays at 0 until the first scroll reading, so the server's
  // frame matches the first client render. A page loaded part-way down glides into place for a
  // moment, then the panel follows the scroll exactly. Under reduced motion it takes its full size
  // at once as soon as it enters the scrollport, and keeps it.
  const grown = useMotionValue(0)
  const firstReading = React.useRef<number | null>(null)
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (reduce) {
      if (progress > 0) grown.set(1)
      return
    }
    const now = performance.now()
    firstReading.current ??= now
    if (now - firstReading.current < SETTLE_MS) {
      animate(grown, progress, { duration: 0.5, ease: EASE })
    } else {
      grown.stop()
      grown.set(progress)
    }
  })

  const scale = useTransform(grown, [0, 1], [from, 1])
  // The radius is drawn before the scale, so it is divided by it to look the same on screen.
  const borderRadius = useTransform(grown, (value) => {
    const size = from + (1 - from) * value
    return `${(radius * (1 - value)) / size}px`
  })

  return (
    <div ref={box} data-slot="scroll-scale" className={cn("relative", className)} {...props}>
      <motion.div
        className="relative size-full overflow-hidden will-change-transform"
        style={{ scale, borderRadius }}
      >
        {children}
      </motion.div>
    </div>
  )
}
