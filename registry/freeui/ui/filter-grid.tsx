"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface FilterGridProps<T> extends Omit<React.ComponentProps<"ul">, "children"> {
  /** The items to show, filtered and sorted, in order. */
  items: T[]
  /** A stable key for each item, the same across filters, so an item that stays moves rather than leaving and coming back. */
  getKey: (item: T) => React.Key
  /** What each cell shows. */
  children: (item: T, index: number) => React.ReactNode
  /** Classes for each cell, merged last. */
  itemClassName?: string
}

const EASE = [0.22, 1, 0.36, 1] as const
const SPRING = { type: "spring", stiffness: 400, damping: 36 } as const

/**
 * A grid whose cells glide to their new places when the items are filtered or sorted. Cells that
 * join fade and grow in, and cells that leave fade and shrink out while the rest close up.
 * It holds no filter controls: filter and sort the items yourself and pass the result.
 */
export function FilterGrid<T>({
  items,
  getKey,
  children,
  itemClassName,
  className,
  ...props
}: FilterGridProps<T>) {
  const reduce = useReducedMotion()

  return (
    <ul
      data-slot="filter-grid"
      className={cn("relative grid grid-cols-2 gap-3 sm:grid-cols-3", className)}
      {...props}
    >
      {/* initial={false}: what is there on the first render is simply there. */}
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item, index) => (
          <motion.li
            key={getKey(item)}
            // position: a cell keeps its size, so its content never stretches on the way.
            layout="position"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            // Reduced motion: cells take their places at once, a leaving one goes at once too, so
            // it never shows over the others, and a joining one only fades in.
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0 } }
                : { opacity: 0, scale: 0.92, transition: { duration: 0.2, ease: EASE } }
            }
            transition={
              reduce
                ? { duration: 0.15, layout: { duration: 0 }, scale: { duration: 0 } }
                : { duration: 0.4, ease: EASE, layout: SPRING }
            }
            className={cn("min-w-0", itemClassName)}
          >
            {children(item, index)}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
