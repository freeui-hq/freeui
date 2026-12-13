"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface PresenceListProps extends React.ComponentProps<"ul"> {
  /** Keyed elements, one per row. A row comes in when its key appears and goes out when it goes. */
  children?: React.ReactNode
  /** Space between rows, in px. It closes with a row as it leaves, so use it instead of gap. */
  gap?: number
  /** Animate the rows there on the first render too. */
  appear?: boolean
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * A list whose rows slide and fade in when they are added and fold away when they are removed,
 * while the rows around them close the gap. Give each child a key; reduced motion only fades.
 */
export function PresenceList({
  children,
  gap = 8,
  appear = false,
  className,
  style,
  ...props
}: PresenceListProps) {
  const reduce = useReducedMotion()
  const rows = React.Children.toArray(children).filter(React.isValidElement)

  // The row's box folds open while what is in it, with the space under it, slides and fades.
  // Reduced motion keeps the same first frame and only lets the opacity take time: the box opens at
  // once and the row fades in, and on the way out it fades and then the box closes at once.
  const box = {
    hidden: { height: 0, overflow: "hidden" },
    shown: { height: "auto", transitionEnd: { overflow: "visible" } },
  }
  const content = {
    hidden: { opacity: 0, y: -8 },
    shown: { opacity: 1, y: 0 },
  }
  const enter = reduce ? { duration: 0 } : { duration: 0.4, ease: EASE }
  const enterContent = reduce
    ? { opacity: { duration: 0.2 }, y: { duration: 0 } }
    : { duration: 0.4, delay: 0.06, ease: EASE }
  const leave = reduce ? { duration: 0, delay: 0.2 } : { duration: 0.32, delay: 0.08, ease: EASE }
  const leaveContent = reduce ? { duration: 0.2 } : { duration: 0.16, ease: "easeOut" as const }

  return (
    <ul
      data-slot="presence-list"
      className={cn("flex flex-col", className)}
      // The last row's space is not between rows, so the list takes it back.
      style={{ marginBottom: rows.length ? -gap : undefined, ...style }}
      {...props}
    >
      <AnimatePresence initial={appear}>
        {rows.map((row) => (
          <motion.li
            key={row.key}
            initial="hidden"
            animate="shown"
            exit="hidden"
            variants={{
              hidden: { ...box.hidden, transition: leave },
              shown: { ...box.shown, transition: enter },
            }}
          >
            <motion.div
              style={{ paddingBottom: gap }}
              variants={{
                hidden: { ...content.hidden, transition: leaveContent },
                shown: { ...content.shown, transition: enterContent },
              }}
            >
              {row}
            </motion.div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
