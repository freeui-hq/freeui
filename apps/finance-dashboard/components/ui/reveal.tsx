"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type RevealPreset = "rise" | "fade" | "blur" | "scale" | "slide-left" | "slide-right" | "mask"

/** Where a preset starts. Every preset ends on the content as laid out: opaque, in place, sharp and unmasked. */
interface RevealFrom {
  opacity?: number
  x?: number
  y?: number
  scale?: number
  filter?: string
  maskImage?: string
}

/** Every preset, in the order to list them, with what it does. */
export const revealPresets: Record<RevealPreset, { description: string; from: RevealFrom }> = {
  rise: {
    description: "Rises 16px as it fades in and sharpens from a soft blur. The default.",
    from: { opacity: 0, y: 16, filter: "blur(8px)" },
  },
  fade: {
    description: "Fades in without moving.",
    from: { opacity: 0 },
  },
  blur: {
    description: "Fades in and sharpens from a strong blur, without moving.",
    from: { opacity: 0, filter: "blur(16px)" },
  },
  scale: {
    description: "Grows from 96% of its size as it fades in.",
    from: { opacity: 0, scale: 0.96 },
  },
  "slide-left": {
    description: "Slides in from 24px to the left as it fades in.",
    from: { opacity: 0, x: -24 },
  },
  "slide-right": {
    description: "Slides in from 24px to the right as it fades in.",
    from: { opacity: 0, x: 24 },
  },
  // A mask, not clip-path: Chromium counts an element's own clip-path when it checks whether the
  // element is in view, so a fully clipped one would never reveal.
  mask: {
    description: "Wipes into view from its bottom edge, at full opacity. Suits headlines and images.",
    from: { maskImage: "linear-gradient(to top, black 0%, transparent 0%)" },
  },
}

const shown: Required<RevealFrom> = {
  opacity: 1,
  x: 0,
  y: 0,
  scale: 1,
  filter: "blur(0px)",
  maskImage: "linear-gradient(to top, black 100%, transparent 100%)",
}

const EASE = [0.22, 1, 0.36, 1] as const

/** What a RevealGroup hands each child: the preset and when its turn starts. */
const RevealGroupContext = React.createContext<{ preset?: RevealPreset; delay: number } | null>(null)

// Motion owns these event names on motion elements, so the native versions are left out.
type DivProps = Omit<React.ComponentProps<"div">, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">

export interface RevealProps extends DivProps {
  children: React.ReactNode
  /** How the content enters. Inside a RevealGroup, defaults to the group's preset. */
  preset?: RevealPreset
  /** Seconds before the reveal starts. Inside a RevealGroup, defaults to this child's turn. */
  delay?: number
  /** Distance to rise from, in px, for any preset. rise defaults to 16, the others to 0. */
  y?: number
  /** Start blurred and sharpen. rise and blur start blurred; true adds an 8px blur to the others, false removes it. */
  blur?: boolean
  /** Seconds the reveal takes. */
  duration?: number
  /** Only reveal the first time it scrolls into view. */
  once?: boolean
  /** How much of the element must be visible before it reveals, 0 to 1. */
  amount?: number
}

/**
 * Brings its content in with a named preset the first time it scrolls into view.
 * Use it for one deliberate moment per page, not on every section.
 */
export function Reveal({
  children,
  preset,
  delay,
  y,
  blur,
  duration = 0.7,
  once = true,
  amount = 0.3,
  className,
  ...props
}: RevealProps) {
  const reduce = useReducedMotion()
  const group = React.useContext(RevealGroupContext)

  const from = { ...revealPresets[preset ?? group?.preset ?? "rise"].from }
  if (y !== undefined) from.y = y
  if (blur === true) from.filter ??= "blur(8px)"
  if (blur === false && from.filter) from.filter = "blur(0px)"
  // Motion reads initial once, at mount. If the preset changes before the reveal, such as one picked
  // by screen width, the keys the first one set must still come back to rest.
  const [first] = React.useState(from)
  const keys = [...new Set([...Object.keys(first), ...Object.keys(from)])] as (keyof RevealFrom)[]
  const to = Object.fromEntries(keys.map((key) => [key, shown[key]])) as RevealFrom

  // The static HTML is rendered before the reduced-motion preference is known, so both branches
  // start from the same hidden state. Reduced motion skips the duration and delay instead.
  return (
    <motion.div
      data-slot="reveal"
      className={cn(className)}
      initial={first}
      // A finished wipe drops its mask, which hides shadows and focus rings outside the box.
      whileInView={{ ...to, transitionEnd: keys.includes("maskImage") ? { maskImage: "none" } : undefined }}
      viewport={{ once, amount }}
      transition={reduce ? { duration: 0 } : { duration, delay: delay ?? group?.delay ?? 0, ease: EASE }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export interface RevealGroupProps extends React.ComponentProps<"div"> {
  /** Seconds between one child's start and the next. */
  stagger?: number
  /** Preset for the Reveals inside, unless they set their own. Inside another RevealGroup, defaults to its preset. */
  preset?: RevealPreset
  /** Seconds before the first child starts. Inside another RevealGroup, defaults to this group's turn. */
  delay?: number
}

/**
 * Staggers the Reveals inside it. Each direct child takes the next turn, and every Reveal in that
 * child, however deeply nested, starts on its turn with the group's preset unless it sets its own.
 */
export function RevealGroup({ stagger = 0.08, preset, delay, className, children, ...props }: RevealGroupProps) {
  const parent = React.useContext(RevealGroupContext)
  const start = delay ?? parent?.delay ?? 0
  let turn = 0

  return (
    <div data-slot="reveal-group" className={cn(className)} {...props}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child) ? (
          <RevealGroupContext.Provider value={{ preset: preset ?? parent?.preset, delay: start + stagger * turn++ }}>
            {child}
          </RevealGroupContext.Provider>
        ) : (
          child
        )
      )}
    </div>
  )
}
