"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react"

import { cn } from "@/lib/utils"

export interface StickyStackProps extends React.ComponentProps<"div"> {
  /** Distance from the top of the scrollport where the first card pins, in px. */
  top?: number
  /** How much more each later card pins below the one before, in px, so the edges of the stack show. */
  peek?: number
  /** Space between the cards before they stack, in px. More space means more scrolling per card. */
  gap?: number
  /** How much a covered card shrinks, as a share of its size. */
  shrink?: number
  /** How much a covered card darkens, 0 to 1. */
  dim?: number
  /** A scrolling element to follow instead of the page. It needs a position, such as relative. */
  container?: React.RefObject<HTMLElement | null>
}

/**
 * A list of cards that pin one over the other as the reader scrolls. Each card that the next one
 * covers shrinks a little and darkens, so the stack reads as depth. Every direct child is a card.
 */
export function StickyStack({
  top = 0,
  peek = 12,
  gap = 32,
  shrink = 0.06,
  dim = 0.25,
  container,
  className,
  children,
  ...props
}: StickyStackProps) {
  const cards = React.Children.toArray(children)

  return (
    <div data-slot="sticky-stack" className={cn("relative", className)} {...props}>
      {cards.map((card, index) => (
        <StickyStackCard
          key={React.isValidElement(card) && card.key != null ? card.key : index}
          last={index === cards.length - 1}
          top={top + index * peek}
          nextTop={top + (index + 1) * peek}
          gap={gap}
          shrink={shrink}
          dim={dim}
          container={container}
        >
          {card}
        </StickyStackCard>
      ))}
    </div>
  )
}

function StickyStackCard({
  last,
  top,
  nextTop,
  gap,
  shrink,
  dim,
  container,
  children,
}: {
  last: boolean
  top: number
  nextTop: number
  gap: number
  shrink: number
  dim: number
  container?: React.RefObject<HTMLElement | null>
  children: React.ReactNode
}) {
  const reduce = useReducedMotion()
  // The gap after the card ends where the next card starts in the flow. It is not sticky, so it
  // scrolls with the page and says how far the next card has come: 0 as its top enters at the
  // bottom of the scrollport, 1 once it has pinned.
  const marker = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: marker,
    container,
    offset: ["end end", `end ${nextTop}px`],
  })
  // The last card is never covered. Under reduced motion the card shrinks and dims at once, the
  // moment the next card pins over it, and the change hides beneath that card.
  const covered = useMotionValue(0)
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (last) return
    covered.set(reduce ? (progress >= 1 ? 1 : 0) : progress)
  })
  const scale = useTransform(covered, [0, 1], [1, 1 - shrink])
  const filter = useTransform(covered, (value) => `brightness(${1 - dim * value})`)

  return (
    <>
      <div className="sticky" style={{ top }}>
        <motion.div className="origin-top will-change-transform" style={{ scale, filter }}>
          {children}
        </motion.div>
      </div>
      <div ref={marker} aria-hidden style={{ height: last ? 0 : gap }} />
    </>
  )
}
