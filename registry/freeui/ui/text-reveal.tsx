"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion, type Variants } from "motion/react"

import { cn } from "@/lib/utils"

type TextRevealTag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div"

export interface TextRevealProps {
  /** Plain text to reveal. */
  children: string
  /** Element to render. */
  as?: TextRevealTag
  /** Reveal word by word, or character by character. */
  by?: "word" | "character"
  /** Seconds before the first segment starts. */
  delay?: number
  /** Seconds between segments. Defaults to 0.06 for words, 0.018 for characters. */
  stagger?: number
  /** Start when scrolled into view, or straight away on mount. */
  trigger?: "inView" | "mount"
  /** Only play once. */
  once?: boolean
  className?: string
}

const EASE = [0.22, 1, 0.36, 1] as const

// The static HTML is rendered before the reduced-motion preference is known, so both variant sets
// start from the same hidden state. With reduced motion, the blur and offset clear at once.
const hidden = { opacity: 0, y: "0.35em", filter: "blur(8px)" }
const shown = { opacity: 1, y: 0, filter: "blur(0px)" }

const segment: Variants = {
  hidden,
  visible: { ...shown, transition: { duration: 0.65, ease: EASE } },
}

const segmentReduced: Variants = {
  hidden,
  visible: { ...shown, transition: { duration: 0.2, y: { duration: 0 }, filter: { duration: 0 } } },
}

/**
 * Reveals a line of text word by word (or letter by letter) with a soft rise and de-blur.
 * Screen readers get the whole sentence at once.
 */
export function TextReveal({
  children,
  as = "p",
  by = "word",
  delay = 0,
  stagger,
  trigger = "inView",
  once = true,
  className,
}: TextRevealProps) {
  const ref = React.useRef<HTMLElement>(null)
  const inView = useInView(ref, { once, amount: 0.5 })
  const reduce = useReducedMotion()
  const show = trigger === "mount" || inView
  const variants = reduce ? segmentReduced : segment
  const step = stagger ?? (by === "word" ? 0.06 : 0.018)

  // Split into words and the whitespace between them, keeping the whitespace so lines wrap naturally.
  const tokens = React.useMemo(() => children.split(/(\s+)/).filter(Boolean), [children])
  const MotionTag = motion[as] as typeof motion.p

  return (
    <MotionTag
      ref={ref as React.Ref<HTMLParagraphElement>}
      data-slot="text-reveal"
      className={cn(className)}
      initial="hidden"
      animate={show ? "visible" : "hidden"}
      transition={{ staggerChildren: step, delayChildren: delay }}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {tokens.map((token, i) => {
          if (/^\s+$/.test(token)) return token
          if (by === "word") {
            return (
              <motion.span key={i} variants={variants} className="inline-block will-change-transform">
                {token}
              </motion.span>
            )
          }
          // Characters stay grouped per word so a line never breaks mid-word.
          return (
            <span key={i} className="inline-block whitespace-nowrap">
              {Array.from(token).map((char, j) => (
                <motion.span key={j} variants={variants} className="inline-block will-change-transform">
                  {char}
                </motion.span>
              ))}
            </span>
          )
        })}
      </span>
    </MotionTag>
  )
}
