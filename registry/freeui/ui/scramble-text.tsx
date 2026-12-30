"use client"

import * as React from "react"
import { useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/?"

type ScrambleTextTag = "span" | "p" | "div" | "h1" | "h2" | "h3"

export interface ScrambleTextProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Plain text to settle on. */
  children: string
  /** Scramble on mount, when scrolled into view, or each time the pointer enters. */
  trigger?: "mount" | "inView" | "hover"
  /** Seconds of pure scrambling before letters start to settle. */
  delay?: number
  /** Milliseconds between one letter settling and the next. */
  speed?: number
  /** Characters to scramble through. */
  glyphs?: string
  as?: ScrambleTextTag
}

/**
 * Text that resolves out of random characters, left to right, like a display decoding a
 * message. Screen readers get the real text straight away.
 */
export function ScrambleText({
  children: text,
  trigger = "inView",
  delay = 0,
  speed = 45,
  glyphs = GLYPHS,
  as = "span",
  className,
  onPointerEnter,
  ref,
  ...props
}: ScrambleTextProps) {
  const rootRef = React.useRef<HTMLSpanElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const inView = useInView(rootRef, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  // The letters of a scramble, kept with the text they scramble. A new text shows as itself at once,
  // and the scramble of the old one is dropped, so it cannot come back if that text returns.
  const [scramble, setScramble] = React.useState<{ text: string; letters: string } | null>(null)
  if (scramble && scramble.text !== text) setScramble(null)
  const display = scramble?.text === text ? scramble.letters : text
  const frame = React.useRef(0)
  const running = React.useRef(false)

  const run = React.useCallback(() => {
    if (reduce || running.current) return
    running.current = true
    const chars = Array.from(text)
    const start = performance.now() + delay * 1000
    let lastChurn = 0

    const tick = (now: number) => {
      // Re-roll the unsettled letters about 30 times a second, not on every frame.
      if (now - lastChurn >= 32) {
        lastChurn = now
        const settled = now < start ? 0 : Math.floor((now - start) / speed)
        if (settled >= chars.length) {
          setScramble(null)
          running.current = false
          return
        }
        setScramble({
          text,
          letters: chars
            .map((char, index) =>
              index < settled || /\s/.test(char) ? char : glyphs[Math.floor(Math.random() * glyphs.length)]
            )
            .join(""),
        })
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [text, delay, speed, glyphs, reduce])

  // A new text stops the scramble of the old one.
  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      running.current = false
    },
    [text]
  )

  React.useEffect(() => {
    if (trigger === "mount" || (trigger === "inView" && inView)) run()
  }, [trigger, inView, run])

  const Tag = as as "span"

  return (
    <Tag
      ref={rootRef}
      data-slot="scramble-text"
      className={cn(className)}
      onPointerEnter={(event: React.PointerEvent<HTMLSpanElement>) => {
        onPointerEnter?.(event)
        if (trigger === "hover") run()
      }}
      {...props}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>{display}</span>
    </Tag>
  )
}
