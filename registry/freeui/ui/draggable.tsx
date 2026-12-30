"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

// Motion owns these event names on motion elements, so the native versions are left out.
type DivProps = Omit<
  React.ComponentProps<"div">,
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
>

export interface DraggableProps extends DivProps {
  /** What it may not leave: its parent element, another element by ref, or false for anywhere. */
  bounds?: "parent" | React.RefObject<HTMLElement | null> | false
  /** Spring back to where it started when let go, and when keyboard focus leaves it. */
  returnToOrigin?: boolean
  /** How far past the bounds it stretches while held, from 0 (a hard edge) to 1. */
  elastic?: number
  /** How far one arrow key press moves it, in px. Shift moves four times as far. */
  step?: number
}

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
// After a throw: glide on with the release speed, then settle inside the bounds on the interaction spring.
const THROW = { power: 0.3, timeConstant: 300, bounceStiffness: 400, bounceDamping: 32 }

/**
 * Makes its content draggable inside its parent or another element, gliding on after a throw and
 * stretching a little past the edge before it springs back. Arrow keys move it when it has focus.
 */
export function Draggable({
  bounds = "parent",
  returnToOrigin = false,
  elastic = 0.2,
  step = 16,
  className,
  children,
  onKeyDown,
  onBlur,
  ref,
  ...props
}: DraggableProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const parentRef = React.useRef<HTMLElement | null>(null)
  const hintId = React.useId()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const target = React.useRef<{ x: number; y: number } | null>(null)

  React.useLayoutEffect(() => {
    parentRef.current = rootRef.current?.parentElement ?? null
  }, [])

  const constraints = bounds === "parent" ? parentRef : bounds || undefined

  function moveTo(nextX: number, nextY: number) {
    target.current = { x: nextX, y: nextY }
    if (reduce) {
      x.jump(nextX)
      y.jump(nextY)
    } else {
      animate(x, nextX, SPRING)
      animate(y, nextY, SPRING)
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.target !== event.currentTarget) return
    if (event.key === "Escape" || event.key === "Home") {
      event.preventDefault()
      moveTo(0, 0)
      return
    }
    const distance = event.shiftKey ? step * 4 : step
    let dx = 0
    let dy = 0
    if (event.key === "ArrowLeft") dx = -distance
    else if (event.key === "ArrowRight") dx = distance
    else if (event.key === "ArrowUp") dy = -distance
    else if (event.key === "ArrowDown") dy = distance
    else return
    event.preventDefault()

    // Step from where the last key sent it, not where a running spring has got to, so held keys keep pace.
    // A drag clears that, and the step starts from where the drag left it.
    const from = target.current ?? { x: x.get(), y: y.get() }
    let nextX = from.x + dx
    let nextY = from.y + dy
    const box = (
      bounds === "parent" ? parentRef.current : bounds ? bounds.current : null
    )?.getBoundingClientRect()
    if (box) {
      // Where it would sit untransformed, from what is on screen now.
      const element = event.currentTarget
      const self = element.getBoundingClientRect()
      const shown = new DOMMatrixReadOnly(getComputedStyle(element).transform)
      const left = self.left - shown.m41
      const top = self.top - shown.m42
      nextX = Math.min(Math.max(nextX, box.left - left), box.right - left - self.width)
      nextY = Math.min(Math.max(nextY, box.top - top), box.bottom - top - self.height)
    }
    moveTo(nextX, nextY)
  }

  return (
    <motion.div
      ref={rootRef}
      data-slot="draggable"
      tabIndex={0}
      role="group"
      aria-roledescription="draggable"
      aria-describedby={hintId}
      drag
      dragConstraints={constraints}
      dragElastic={reduce ? 0 : elastic}
      dragMomentum={!reduce}
      dragSnapToOrigin={returnToOrigin}
      dragTransition={reduce ? undefined : THROW}
      style={{ x, y }}
      whileDrag={reduce ? undefined : { scale: 1.02 }}
      className={cn(
        "relative w-fit cursor-grab touch-none rounded-xl outline-none select-none active:cursor-grabbing",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        className
      )}
      onDragStart={() => {
        target.current = null
      }}
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        onBlur?.(event)
        if (returnToOrigin) moveTo(0, 0)
      }}
      {...props}
    >
      {children}
      <span id={hintId} className="sr-only">
        Use the arrow keys to move it, with Shift for larger steps. Escape puts it back where it
        started.
      </span>
    </motion.div>
  )
}
