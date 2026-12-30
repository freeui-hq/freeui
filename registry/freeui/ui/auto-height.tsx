"use client"

import * as React from "react"
import { animate, useReducedMotion, type AnimationPlaybackControls } from "motion/react"

import { cn } from "@/lib/utils"

export interface AutoHeightProps extends React.ComponentProps<"div"> {
  /** Seconds the change in height takes. */
  duration?: number
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Animates its own height whenever its content grows or shrinks, for whatever reason: a new tab,
 * the next step of a form, text that expands. It clips its content only while it moves. When the
 * width changes, as on a window resize, it follows at once.
 */
export function AutoHeight({ duration = 0.4, className, children, ref, ...props }: AutoHeightProps) {
  const reduce = useReducedMotion()
  const outer = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => outer.current!, [])
  const inner = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const box = outer.current
    const content = inner.current
    if (!box || !content) return

    let last: { width: number; height: number } | null = null
    let running: AnimationPlaybackControls | null = null

    const settle = () => {
      running = null
      box.style.height = ""
      box.style.overflow = ""
    }

    // ResizeObserver reports after layout and before paint, so the new height is never seen until
    // the box is set back to the old one and grows or shrinks from there.
    const observer = new ResizeObserver(([entry]) => {
      const size = entry?.borderBoxSize?.[0]
      const width = size?.inlineSize ?? content.offsetWidth
      const height = size?.blockSize ?? content.offsetHeight
      const before = last
      last = { width, height }
      if (!before || before.height === height) return

      // Padding and border on the box itself are on top of the content's height.
      const style = getComputedStyle(box)
      const chrome = ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"].reduce(
        (sum, key) => sum + (parseFloat(style[key as "paddingTop"]) || 0),
        0
      )
      // Mid-way, start from where it is now; at rest, from where the content was.
      const from = running ? box.offsetHeight : before.height + chrome
      running?.stop()

      // Reflowing to a new width is not a change to show, and reduced motion skips the move.
      if (reduce || before.width !== width) return settle()

      box.style.overflow = "hidden"
      box.style.height = `${from}px`
      const controls = animate(
        box,
        { height: [`${from}px`, `${height + chrome}px`] },
        { duration, ease: EASE }
      )
      running = controls
      controls.then(() => {
        if (running === controls) settle()
      })
    })
    observer.observe(content)

    return () => {
      observer.disconnect()
      running?.stop()
      settle()
    }
  }, [reduce, duration])

  return (
    <div ref={outer} data-slot="auto-height" className={cn(className)} {...props}>
      {/* flow-root keeps the content's margins inside, where they are measured. */}
      <div ref={inner} className="flow-root">
        {children}
      </div>
    </div>
  )
}
