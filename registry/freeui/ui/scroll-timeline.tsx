"use client"

import * as React from "react"
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react"

import { cn } from "@/lib/utils"

export interface ScrollTimelineStep {
  /** The step's name. */
  title: React.ReactNode
  /** A line or two about the step. */
  body?: React.ReactNode
  /** A short label above the title, such as a date or a week. */
  label?: React.ReactNode
}

export interface ScrollTimelineProps extends React.ComponentProps<"div"> {
  /** The steps, in order. */
  steps: ScrollTimelineStep[]
  /** A scrolling element to follow instead of the page. It needs a position, such as relative. */
  container?: React.RefObject<HTMLElement | null>
}

const SPRING = { stiffness: 400, damping: 40 }

/**
 * A vertical list of steps on a line that fills with the primary colour as the reader scrolls. The
 * fill always ends at the middle of the scrollport, and each step's marker lights up as it passes.
 */
export function ScrollTimeline({ steps, container, className, ...props }: ScrollTimelineProps) {
  const line = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  // Empty while the line's top is below the middle of the scrollport, full once its bottom is above it.
  const { scrollYProgress } = useScroll({
    target: line,
    container,
    offset: ["start center", "end center"],
  })
  const smooth = useSpring(scrollYProgress, SPRING)

  return (
    <div data-slot="scroll-timeline" className={cn(className)} {...props}>
      <div className="relative">
        {/* The line starts at the first marker's centre, so the fill reaches it as it starts. */}
        <div
          ref={line}
          aria-hidden
          className="bg-border pointer-events-none absolute start-[5px] top-2.5 bottom-0 w-0.5 overflow-hidden rounded-full"
        >
          <motion.div
            className="bg-primary size-full origin-top"
            style={{ scaleY: reduce ? scrollYProgress : smooth }}
          />
        </div>
        <ol className="relative flex flex-col gap-10">
          {steps.map((step, index) => (
            <ScrollTimelineItem key={index} step={step} container={container} />
          ))}
        </ol>
      </div>
    </div>
  )
}

function ScrollTimelineItem({
  step,
  container,
}: {
  step: ScrollTimelineStep
  container?: React.RefObject<HTMLElement | null>
}) {
  const marker = React.useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  // 1 once the marker's centre is above the middle of the scrollport, which is where the fill ends.
  const { scrollYProgress } = useScroll({
    target: marker,
    container,
    offset: ["center end", "center center"],
  })
  const [lit, setLit] = React.useState(false)
  useMotionValueEvent(scrollYProgress, "change", (progress) => setLit(progress >= 1))

  return (
    <li data-state={lit ? "active" : "inactive"} className="relative ps-8">
      <motion.span
        ref={marker}
        aria-hidden
        className={cn(
          "absolute start-0 top-1 size-3 rounded-full border-2 transition-colors duration-300 motion-reduce:transition-none",
          lit ? "border-primary bg-primary" : "border-border bg-background"
        )}
        initial={false}
        // A small pop as the fill passes. Under reduced motion only the colour changes, at once.
        animate={{ scale: lit && !reduce ? [1, 1.35, 1] : 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      />
      {step.label ? (
        <p className="text-muted-foreground text-xs font-medium">{step.label}</p>
      ) : null}
      <p className="font-medium">{step.title}</p>
      {step.body ? (
        <div className="text-muted-foreground mt-1 text-sm text-pretty">{step.body}</div>
      ) : null}
    </li>
  )
}
