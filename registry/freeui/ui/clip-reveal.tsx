"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type ClipRevealDirection = "up" | "down" | "left" | "right" | "center"

/** Where each wipe starts: the content clipped away entirely, from the edge it travels from. */
const hidden: Record<ClipRevealDirection, string> = {
  up: "inset(100% 0% 0% 0%)",
  down: "inset(0% 0% 100% 0%)",
  left: "inset(0% 0% 0% 100%)",
  right: "inset(0% 100% 0% 0%)",
  center: "inset(50% 50% 50% 50%)",
}
const shown = "inset(0% 0% 0% 0%)"

const EASE = [0.22, 1, 0.36, 1] as const

export interface ClipRevealProps extends React.ComponentProps<"div"> {
  /** The way the wipe travels. up uncovers from the bottom edge upward; center opens from the middle. */
  direction?: ClipRevealDirection
  /** Also let the content settle from a slight zoom while it is uncovered. */
  settle?: boolean
  /** Seconds the wipe takes. */
  duration?: number
  /** Seconds before the wipe starts. */
  delay?: number
  /** How much of the box must be in view before the wipe starts, 0 to 1. */
  amount?: number
}

/**
 * Uncovers its content, usually a photo, with a clip-path wipe the first time it scrolls into
 * view. The box keeps its size throughout, so the layout never shifts.
 */
export function ClipReveal({
  direction = "up",
  settle = true,
  duration = 0.7,
  delay = 0,
  amount = 0.3,
  className,
  children,
  ref,
  ...props
}: ClipRevealProps) {
  const box = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => box.current!, [])
  // The box is watched, not the clipped layer: Chromium counts an element's own clip-path when it
  // checks whether the element is in view, so a fully clipped layer would never be seen.
  const inView = useInView(box, { once: true, amount })
  const reduce = useReducedMotion()

  // The static HTML is rendered before the reduced-motion preference is known, so both branches
  // start clipped. Reduced motion uncovers at once and fades the content in instead.
  return (
    <div
      ref={box}
      data-slot="clip-reveal"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <motion.div
        className="size-full"
        initial={{ clipPath: hidden[direction] }}
        // A finished wipe drops its clip-path, so nothing is left to clip or to composite.
        animate={
          inView
            ? { clipPath: shown, opacity: reduce ? [0, 1] : 1, transitionEnd: { clipPath: "none" } }
            : undefined
        }
        transition={
          reduce
            ? { clipPath: { duration: 0, delay }, opacity: { duration: 0.3, delay } }
            : { duration, delay, ease: EASE }
        }
      >
        <motion.div
          className="size-full"
          initial={{ scale: settle ? 1.08 : 1 }}
          animate={inView ? { scale: 1 } : undefined}
          transition={reduce ? { duration: 0 } : { duration: duration * 1.4, delay, ease: EASE }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  )
}
