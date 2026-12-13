"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion, type TargetAndTransition, type Transition } from "motion/react"

import { cn } from "@/lib/utils"

type SplitTextTag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div"
type SplitTextPreset = "rise" | "fade" | "blur" | "mask"

export interface SplitTextProps extends Omit<React.ComponentProps<"h2">, "children" | "ref"> {
  /** Plain text to split. */
  children: string
  /** Element to render. */
  as?: SplitTextTag
  /** Split into words, or into characters (still grouped per word, so lines break between words). */
  by?: "word" | "character"
  /**
   * How each piece enters. rise: up from below while fading in. fade: opacity only. blur: out of a
   * soft blur. mask: up from behind the line, each word clipped to its own box.
   */
  preset?: SplitTextPreset
  /** Seconds between pieces. Defaults to 0.05 for words, 0.02 for characters. */
  stagger?: number
  /** Seconds before the first piece starts. */
  delay?: number
  /** Seconds each piece takes. */
  duration?: number
  /** Only play the first time it comes into view. */
  once?: boolean
}

const EASE = [0.22, 1, 0.36, 1] as const

// The server renders before the reduced-motion preference is known, so both branches start from the
// same hidden frame and end on the same shown one. Only the transition differs.
const frames: Record<SplitTextPreset, { hidden: TargetAndTransition; shown: TargetAndTransition }> = {
  rise: { hidden: { opacity: 0, y: "0.45em" }, shown: { opacity: 1, y: "0em" } },
  fade: { hidden: { opacity: 0 }, shown: { opacity: 1 } },
  blur: { hidden: { opacity: 0, filter: "blur(10px)" }, shown: { opacity: 1, filter: "blur(0px)" } },
  mask: { hidden: { y: "115%" }, shown: { y: "0%" } },
}

const reducedTransition: Transition = {
  duration: 0.25,
  ease: "easeOut",
  y: { duration: 0 },
  filter: { duration: 0 },
}

/**
 * A heading split into words or characters that enter one after another when it scrolls into view,
 * with a choice of rise, fade, blur or mask. Screen readers get the sentence whole, and lines only
 * break between words.
 */
export function SplitText({
  children,
  as = "h2",
  by = "word",
  preset = "rise",
  stagger,
  delay = 0,
  duration = 0.6,
  once = true,
  className,
  ...props
}: SplitTextProps) {
  const ref = React.useRef<HTMLElement>(null)
  const inView = useInView(ref, { once, amount: 0.4 })
  const reduce = useReducedMotion()
  const Tag = as as React.ElementType

  const step = reduce ? 0 : (stagger ?? (by === "word" ? 0.05 : 0.02))
  const { hidden, shown } = frames[preset]
  const transition: Transition = reduce ? reducedTransition : { duration, ease: EASE }

  // Words and the whitespace between them; whitespace stays text, so lines wrap where they would
  // anyway. Each word knows the stagger index of its first piece.
  const tokens = React.useMemo(() => {
    const words = children.split(/(\s+)/).filter(Boolean).map((text) => {
      const space = /^\s+$/.test(text)
      return { text, space, parts: space ? [] : by === "word" ? [text] : Array.from(text) }
    })
    return words.map((word, i) => ({
      ...word,
      first: words.slice(0, i).reduce((n, w) => n + w.parts.length, 0),
    }))
  }, [children, by])

  const piece = (text: string, i: number) => (
    <motion.span
      key={i}
      className="inline-block whitespace-pre will-change-transform"
      initial={hidden}
      animate={inView ? shown : hidden}
      transition={{ ...transition, delay: inView ? delay + i * step : 0 }}
    >
      {text}
    </motion.span>
  )

  return (
    <Tag ref={ref} data-slot="split-text" className={cn(className)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {tokens.map((token, i) =>
          token.space ? (
            token.text
          ) : (
            <span
              key={i}
              className={cn(
                "inline-block whitespace-nowrap",
                // The mask clips each word to its own line box, with room for accents and descenders.
                // clip-path, unlike overflow, keeps the word on the text's baseline.
                preset === "mask" && "[clip-path:inset(-0.2em_-0.1em_-0.12em_-0.1em)]"
              )}
            >
              {token.parts.map((part, j) => piece(part, token.first + j))}
            </span>
          )
        )}
      </span>
    </Tag>
  )
}
