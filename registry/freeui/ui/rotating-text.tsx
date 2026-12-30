"use client"

import * as React from "react"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface RotatingTextProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The words or short phrases to cycle through. The first is in the server HTML. */
  words: string[]
  /** Milliseconds each word stays before the next rolls in. */
  interval?: number
  /** Seconds the roll and the width change take. */
  duration?: number
  /** Start again after the last word. When false it stops on the last one. */
  loop?: boolean
  /** What screen readers hear in place of the moving word. Defaults to every word, joined with "or". */
  label?: string
}

const EASE = [0.22, 1, 0.36, 1] as const

const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange)
  return () => document.removeEventListener("visibilitychange", onChange)
}
const pageVisible = () => document.visibilityState === "visible"
const pageVisibleOnServer = () => true

/** "launches, releases or events": a list a screen reader can say once, in place of a changing word. */
function listOf(words: string[]) {
  if (words.length < 2) return words[0] ?? ""
  return `${words.slice(0, -1).join(", ")} or ${words[words.length - 1]}`
}

/**
 * One word in a sentence that cycles through a list: each new word rolls in from below as the old
 * one leaves upward, and the width eases from one word to the next. It pauses off screen and in a
 * hidden tab, and screen readers hear the whole list once.
 */
export function RotatingText({
  words: wordsProp,
  interval = 2200,
  duration = 0.5,
  loop = true,
  label,
  className,
  ref,
  ...props
}: RotatingTextProps) {
  const rootRef = React.useRef<HTMLSpanElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const measureRef = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(rootRef, { amount: 0.5 })
  const visible = React.useSyncExternalStore(subscribeVisibility, pageVisible, pageVisibleOnServer)
  const reduce = useReducedMotion()

  // Callers often pass a new array literal each render, so the words are kept until their content changes.
  const [words, setWords] = React.useState(wordsProp)
  const [index, setIndex] = React.useState(0)
  if (wordsProp.join("\u0000") !== words.join("\u0000")) {
    setWords(wordsProp)
    setIndex(0)
  }

  // Widths of every word, measured from hidden copies, so the slot can ease between them.
  const [widths, setWidths] = React.useState<number[] | null>(null)
  React.useEffect(() => {
    const measure = measureRef.current
    if (!measure) return
    const read = () => setWidths(Array.from(measure.children, (child) => child.getBoundingClientRect().width))
    const observer = new ResizeObserver(read)
    observer.observe(measure)
    for (const child of Array.from(measure.children)) observer.observe(child)
    return () => observer.disconnect()
  }, [words])

  const last = index === words.length - 1
  const running = inView && visible && words.length > 1 && (loop || !last)

  React.useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % words.length), interval)
    return () => window.clearTimeout(timer)
  }, [running, index, interval, words.length])

  // Reduced motion keeps the same frames and cross-fades: no roll, no width easing.
  const move = reduce ? { duration: 0 } : { duration, ease: EASE }
  const fade = reduce ? { duration: 0.25, ease: "easeOut" as const } : { duration: duration * 0.8, ease: EASE }
  const width = widths?.[index]
  const spoken = label ?? listOf(words)

  return (
    <span ref={rootRef} data-slot="rotating-text" className={cn("inline", className)} {...props}>
      {spoken ? <span className="sr-only">{spoken}</span> : null}
      <motion.span
        aria-hidden
        className="relative inline-grid justify-items-start whitespace-nowrap [clip-path:inset(0_-0.25em)]"
        initial={false}
        animate={width === undefined ? undefined : { width }}
        transition={move}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={`${index}-${words[index]}`}
            className="col-start-1 row-start-1 inline-block will-change-transform"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            // With reduced motion the old word fades where it stands, then leaves unseen.
            exit={{ y: "-100%", opacity: 0, transition: { y: reduce ? { duration: 0, delay: 0.25 } : move, opacity: fade } }}
            transition={{ y: move, opacity: fade }}
          >
            {words[index]}
          </motion.span>
        </AnimatePresence>
        {/* Hidden copies to measure: out of the layout, but in the same font. */}
        <span ref={measureRef} className="invisible absolute top-0 left-0 flex h-0 w-0 flex-col items-start overflow-hidden">
          {words.map((word, i) => (
            <span key={i} className="whitespace-nowrap">
              {word}
            </span>
          ))}
        </span>
      </motion.span>
    </span>
  )
}
