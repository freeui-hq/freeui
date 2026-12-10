"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { motion, useReducedMotion } from "motion/react"

/**
 * Puts something inside one of Chat Thread's messages, between its words and its buttons. Chat Thread
 * has no place of its own for more than words, so this makes one, in the element it marks with the
 * message's id.
 */
export function UnderMessage({
  id,
  slides,
  children,
}: {
  id: string
  /** Opens, rather than being there from the start. */
  slides: boolean
  children: React.ReactNode
}) {
  const reduce = useReducedMotion()
  const [place] = React.useState(() => document.createElement("div"))

  React.useLayoutEffect(() => {
    const message = document.querySelector(`[data-message="${id}"]`)?.lastElementChild
    message?.insertBefore(place, message.lastElementChild)
    return () => place.remove()
  }, [id, place])

  return createPortal(
    <motion.div
      initial={slides ? { height: 0, opacity: 0 } : false}
      animate={{ height: "auto", opacity: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>,
    place
  )
}
