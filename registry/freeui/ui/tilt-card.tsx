"use client"

import * as React from "react"
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react"

import { cn } from "@/lib/utils"

// Motion owns these event names on motion elements, so the native versions are left out.
type DivProps = Omit<React.ComponentProps<"div">, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">

export interface TiltCardProps extends DivProps {
  /** Most the card leans, in degrees, at its edges. */
  maxTilt?: number
  /** A soft highlight that follows the cursor. */
  glare?: boolean
}

const SPRING = { stiffness: 220, damping: 22, mass: 0.6 }

/**
 * A card that leans toward the cursor in 3D, with a highlight that follows it, and settles
 * back when the cursor leaves. Mouse only: touch and reduced motion get a still card.
 */
export function TiltCard({
  maxTilt = 8,
  glare = true,
  className,
  style,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: TiltCardProps) {
  const reduce = useReducedMotion()
  const rotateX = useSpring(0, SPRING)
  const rotateY = useSpring(0, SPRING)
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(50)
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 30 })
  const highlight = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.32), transparent 55%)`

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event)
    if (reduce || event.pointerType !== "mouse") return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    rotateY.set((x - 0.5) * 2 * maxTilt)
    rotateX.set(-(y - 0.5) * 2 * maxTilt)
    glareX.set(x * 100)
    glareY.set(y * 100)
    glareOpacity.set(1)
  }

  function handlePointerLeave(event: React.PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event)
    rotateX.set(0)
    rotateY.set(0)
    glareOpacity.set(0)
  }

  return (
    <motion.div
      data-slot="tilt-card"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ rotateX, rotateY, transformPerspective: 900, ...style }}
      className={cn("relative isolate rounded-2xl border bg-card text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30", className)}
      {...props}
    >
      {children}
      {glare ? (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
          style={{ opacity: glareOpacity, background: highlight }}
        />
      ) : null}
    </motion.div>
  )
}
