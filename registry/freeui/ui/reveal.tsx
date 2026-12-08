"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface RevealProps {
  children: React.ReactNode
  /** Seconds before the reveal starts. Use it to stagger siblings. */
  delay?: number
  /** Distance to rise from, in px. */
  y?: number
  /** Start blurred and sharpen while rising. */
  blur?: boolean
  /** Seconds the reveal takes. */
  duration?: number
  /** Only reveal the first time it scrolls into view. */
  once?: boolean
  /** How much of the element must be visible before it reveals, 0 to 1. */
  amount?: number
  className?: string
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Rises and sharpens its content the first time it scrolls into view.
 * Use it for one deliberate moment per page, not on every section.
 */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  blur = true,
  duration = 0.7,
  once = true,
  amount = 0.3,
  className,
}: RevealProps) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      data-slot="reveal"
      className={cn(className)}
      initial={{
        opacity: 0,
        y: reduce ? 0 : y,
        filter: blur && !reduce ? "blur(8px)" : "blur(0px)",
      }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once, amount }}
      transition={{ duration: reduce ? 0.2 : duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}
