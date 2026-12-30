"use client"

import * as React from "react"
import { useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

// The caret's blink ships with the component; React 19 hoists this <style> into <head> once.
const css = `@keyframes fui-caret{50%{opacity:0}}[data-fui-caret]{animation:fui-caret 1s steps(1) infinite}@media (prefers-reduced-motion:reduce){[data-fui-caret]{animation:none}}`

export interface TypewriterTextProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Phrases typed one after another, held, then deleted. */
  phrases: string[]
  /** Average milliseconds per typed character. */
  typeSpeed?: number
  /** Milliseconds per deleted character. */
  deleteSpeed?: number
  /** Milliseconds a finished phrase stays before it is deleted. */
  pause?: number
  /** Start again after the last phrase. */
  loop?: boolean
  /** Show a blinking caret. */
  cursor?: boolean
  /** Keep the width of the longest phrase, so the text around it does not move. */
  reserveWidth?: boolean
  /** What screen readers hear. Defaults to every phrase, joined. Pass "" when it is decoration. */
  label?: string
}

type Phase = "holding" | "deleting" | "typing"

/**
 * Types phrases one after another, deletes them and moves on, with a blinking caret.
 * The first phrase is in the server HTML, typing pauses off screen, and reduced motion
 * shows the first phrase as plain text.
 */
export function TypewriterText({
  phrases: phrasesProp,
  typeSpeed = 55,
  deleteSpeed = 28,
  pause = 1800,
  loop = true,
  cursor = true,
  reserveWidth = false,
  label,
  className,
  ref,
  ...props
}: TypewriterTextProps) {
  const rootRef = React.useRef<HTMLSpanElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const inView = useInView(rootRef, { amount: 0.4 })
  const reduce = useReducedMotion()

  // Callers often pass a new array literal each render, so the phrases are kept until their content
  // changes. New phrases start again from the first, shown in full.
  const [phrases, setPhrases] = React.useState(phrasesProp)
  const [index, setIndex] = React.useState(0)
  const [length, setLength] = React.useState(phrasesProp[0]?.length ?? 0)
  const [phase, setPhase] = React.useState<Phase>("holding")
  if (phrasesProp.join("\u0000") !== phrases.join("\u0000")) {
    setPhrases(phrasesProp)
    setIndex(0)
    setLength(phrasesProp[0]?.length ?? 0)
    setPhase("holding")
  }

  React.useEffect(() => {
    if (!inView || reduce || phrases.length === 0) return
    const phrase = phrases[index] ?? ""
    let delay: number
    let step: () => void

    if (phase === "holding") {
      const last = index === phrases.length - 1
      if (phrases.length === 1 || (last && !loop)) return
      delay = pause
      step = () => setPhase("deleting")
    } else if (phase === "deleting") {
      if (length === 0) {
        delay = 250
        step = () => {
          setIndex((index + 1) % phrases.length)
          setPhase("typing")
        }
      } else {
        delay = deleteSpeed
        step = () => setLength(length - 1)
      }
    } else if (length >= phrase.length) {
      delay = 0
      step = () => setPhase("holding")
    } else {
      // A little unevenness reads as typing rather than a ticker.
      delay = typeSpeed * (0.7 + Math.random() * 0.6)
      step = () => setLength(length + 1)
    }

    const timer = window.setTimeout(step, delay)
    return () => window.clearTimeout(timer)
  }, [inView, reduce, phrases, index, length, phase, loop, pause, typeSpeed, deleteSpeed])

  const shown = (phrases[index] ?? "").slice(0, length)
  const longest = phrases.reduce((a, b) => (b.length > a.length ? b : a), "")
  const spoken = label ?? phrases.join(", ")

  return (
    <span
      ref={rootRef}
      data-slot="typewriter-text"
      className={cn(reserveWidth ? "inline-grid" : "inline", className)}
      {...props}
    >
      {spoken ? <span className="sr-only">{spoken}</span> : null}
      <span aria-hidden className="col-start-1 row-start-1 whitespace-pre-wrap">
        {shown}
        {cursor ? (
          <span
            data-fui-caret
            className="ml-px inline-block h-[1em] w-[2px] translate-y-[0.15em] rounded-full bg-current"
          />
        ) : null}
      </span>
      {reserveWidth ? (
        <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-pre-wrap">
          {longest}
          {cursor ? <span className="ml-px inline-block w-[2px]" /> : null}
        </span>
      ) : null}
      <style href="fui-typewriter" precedence="default">
        {css}
      </style>
    </span>
  )
}
