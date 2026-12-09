"use client"

import * as React from "react"
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react"

import { cn } from "@/lib/utils"

// Motion owns these event names on motion elements, so the native versions are left out.
type DivProps = Omit<
  React.ComponentProps<"div">,
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
>

export interface ScrollProgressProps extends DivProps {
  /**
   * A scrolling element to track instead of the page. Render the bar inside it, first for the top
   * edge or last for the bottom edge.
   */
  container?: React.RefObject<HTMLElement | null>
  /** The edge the bar runs along. */
  position?: "top" | "bottom"
}

const SPRING = { stiffness: 400, damping: 40 }

/**
 * A thin bar that fills as the reader scrolls the page or a container. It is fixed to the viewport
 * for the page and sticky inside a container. Assistive technology reads it as a progressbar.
 */
export function ScrollProgress({
  container,
  position = "top",
  className,
  style,
  ...props
}: ScrollProgressProps) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ container })
  const smooth = useSpring(scrollYProgress, SPRING)
  const [percent, setPercent] = React.useState(0)
  useMotionValueEvent(scrollYProgress, "change", (progress) =>
    setPercent(Math.round(progress * 100))
  )

  return (
    <motion.div
      data-slot="scroll-progress"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn(
        "bg-primary pointer-events-none z-50 h-1 origin-left rtl:origin-right",
        container ? "sticky" : "fixed inset-x-0",
        position === "top" ? "top-0" : "bottom-0",
        className
      )}
      style={{ ...style, scaleX: reduce ? scrollYProgress : smooth }}
      {...props}
    />
  )
}
