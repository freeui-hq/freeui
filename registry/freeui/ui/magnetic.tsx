"use client"

import * as React from "react"
import { motion, useReducedMotion, useSpring } from "motion/react"

import { cn } from "@/lib/utils"

export interface MagneticProps extends React.ComponentProps<"div"> {
  /** How far the content follows the cursor, as a fraction of the cursor's offset from centre. */
  strength?: number
}

const SPRING = { stiffness: 220, damping: 16, mass: 0.4 }

/**
 * Wraps any element so it leans toward the mouse cursor and springs back when it leaves.
 * Touch input and reduced-motion users get a static element.
 */
export function Magnetic({
  strength = 0.3,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: MagneticProps) {
  const reduce = useReducedMotion()
  const x = useSpring(0, SPRING)
  const y = useSpring(0, SPRING)

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event)
    if (reduce || event.pointerType !== "mouse") return
    // Measure the static wrapper, not the moving child, so the pull never feeds back on itself.
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength)
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength)
  }

  function handlePointerLeave(event: React.PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event)
    x.set(0)
    y.set(0)
  }

  return (
    <div
      data-slot="magnetic"
      className={cn("inline-block", className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...props}
    >
      <motion.div style={{ x, y }}>{children}</motion.div>
    </div>
  )
}
