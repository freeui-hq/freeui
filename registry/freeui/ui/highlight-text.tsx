"use client"

import * as React from "react"
import { useInView } from "motion/react"

import { cn } from "@/lib/utils"

export interface HighlightTextProps extends React.ComponentProps<"mark"> {
  /** marker: behind the whole line of text. underline: a thick stroke along the lower third. */
  variant?: "marker" | "underline"
  /** Any CSS colour. Defaults to the theme's primary colour, see-through, so the text stays readable. */
  color?: string
  /** Seconds the sweep takes, across every line together. */
  duration?: number
  /** Seconds to wait once it is in view. */
  delay?: number
  /** Sweep when scrolled into view, or straight away on mount. */
  trigger?: "inView" | "mount"
}

/**
 * An inline marker highlight that sweeps behind a phrase when it comes into view. The phrase can
 * wrap: the sweep runs along the first line, then the next, as a pen would.
 */
export function HighlightText({
  variant = "marker",
  color = "color-mix(in oklab, var(--primary) 22%, transparent)",
  duration = 0.8,
  delay = 0,
  trigger = "inView",
  className,
  style,
  children,
  ref,
  ...props
}: HighlightTextProps) {
  const rootRef = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const inView = useInView(rootRef, { once: true, amount: 0.8 })
  const shown = trigger === "mount" || inView

  return (
    <mark
      ref={rootRef}
      data-slot="highlight-text"
      data-shown={shown || undefined}
      className={cn(
        // One background across every line: box-decoration-break slice lays the lines end to end, so a
        // growing background-size fills the first line, then the next.
        "rounded-[0.2em] bg-transparent bg-no-repeat px-[0.1em] text-inherit [box-decoration-break:slice]",
        "transition-[background-size] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        "bg-[image:linear-gradient(var(--fui-highlight),var(--fui-highlight))] bg-left-bottom",
        variant === "marker"
          ? "bg-size-[0%_100%] data-shown:bg-size-[100%_100%]"
          : "bg-size-[0%_0.38em] data-shown:bg-size-[100%_0.38em]",
        className
      )}
      style={
        {
          "--fui-highlight": color,
          transitionDuration: `${duration}s`,
          transitionDelay: `${delay}s`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {children}
    </mark>
  )
}
