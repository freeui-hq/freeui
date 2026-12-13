"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

type ChildProps = {
  className?: string
  children?: React.ReactNode
  onPointerDown?: React.PointerEventHandler
  onPointerUp?: React.PointerEventHandler
  onPointerLeave?: React.PointerEventHandler
  onPointerCancel?: React.PointerEventHandler
  onKeyDown?: React.KeyboardEventHandler
  onKeyUp?: React.KeyboardEventHandler
  onBlur?: React.FocusEventHandler
}

export interface PressRippleProps extends React.ComponentProps<"button"> {
  /**
   * Radix-style composition: put the ripple on the only child instead of rendering a <button>,
   * for example on your own Button or a Next.js <Link>.
   */
  asChild?: boolean
  /**
   * Base UI-style composition: render this element instead of a <button>, e.g. render={<a href="/start" />}.
   * The shadcn CLI rewrites `asChild` to `render` in Base UI projects, so both are supported.
   */
  render?: React.ReactElement<ChildProps>
  /** How strong the ripple starts, as an opacity of the text colour. */
  strength?: number
}

type Ripple = { id: number; x: number; y: number; size: number; held: boolean }

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Draws a ripple in the text colour from the exact point of a press, or from the centre for a key press.
 * Brings no look of its own: wrap your button with asChild or render, or style the <button> it renders.
 */
export function PressRipple({
  asChild = false,
  render,
  strength = 0.2,
  className,
  children,
  type,
  ...props
}: PressRippleProps) {
  const reduce = useReducedMotion()
  const [ripples, setRipples] = React.useState<Ripple[]>([])
  const nextId = React.useRef(0)
  const keyHeld = React.useRef(false)

  function start(element: Element, x: number, y: number) {
    const rect = element.getBoundingClientRect()
    // Big enough to reach the farthest corner from the press.
    const size = 2 * Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
    const id = nextId.current++
    setRipples((current) => [...current, { id, x, y, size, held: true }])
  }

  function release() {
    setRipples((current) =>
      current.some((ripple) => ripple.held)
        ? current.map((ripple) => ({ ...ripple, held: false }))
        : current
    )
  }

  const target =
    render && React.isValidElement(render)
      ? render
      : asChild && React.isValidElement<ChildProps>(children)
        ? children
        : null
  const own = props as ChildProps
  const theirs = target?.props ?? {}

  const handlers: ChildProps = {
    onPointerDown(event) {
      own.onPointerDown?.(event)
      theirs.onPointerDown?.(event)
      if (event.button !== 0) return
      const rect = event.currentTarget.getBoundingClientRect()
      start(event.currentTarget, event.clientX - rect.left, event.clientY - rect.top)
    },
    onPointerUp(event) {
      own.onPointerUp?.(event)
      theirs.onPointerUp?.(event)
      release()
    },
    onPointerLeave(event) {
      own.onPointerLeave?.(event)
      theirs.onPointerLeave?.(event)
      release()
    },
    onPointerCancel(event) {
      own.onPointerCancel?.(event)
      theirs.onPointerCancel?.(event)
      release()
    },
    onKeyDown(event) {
      own.onKeyDown?.(event)
      theirs.onKeyDown?.(event)
      if (event.repeat || keyHeld.current) return
      // Enter presses buttons and links; Space only presses buttons.
      const presses =
        event.key === "Enter" || (event.key === " " && event.currentTarget.tagName !== "A")
      if (!presses) return
      const rect = event.currentTarget.getBoundingClientRect()
      start(event.currentTarget, rect.width / 2, rect.height / 2)
      // Enter clicks on key down, so its ripple lets go at once; Space clicks when the key comes up.
      if (event.key === "Enter") release()
      else keyHeld.current = true
    },
    onKeyUp(event) {
      own.onKeyUp?.(event)
      theirs.onKeyUp?.(event)
      keyHeld.current = false
      release()
    },
    onBlur(event) {
      own.onBlur?.(event)
      theirs.onBlur?.(event)
      keyHeld.current = false
      release()
    },
  }

  const layer = (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          className="absolute rounded-full bg-current"
          style={{
            left: ripple.x - ripple.size / 2,
            top: ripple.y - ripple.size / 2,
            width: ripple.size,
            height: ripple.size,
          }}
          initial={{ scale: 0, opacity: strength }}
          animate={{ scale: 1, opacity: ripple.held ? strength : 0 }}
          transition={{
            scale: reduce ? { duration: 0 } : { duration: 0.55, ease: EASE },
            opacity: { duration: reduce ? 0.2 : 0.45, ease: "easeOut" },
          }}
          onAnimationComplete={() => {
            if (!ripple.held)
              setRipples((current) => current.filter((item) => item.id !== ripple.id))
          }}
        />
      ))}
    </span>
  )

  const classes = cn("relative isolate overflow-hidden", className)
  const shared = { ...(props as Record<string, unknown>), ...handlers, "data-slot": "press-ripple" }

  if (target) {
    return React.cloneElement(
      target,
      { ...shared, className: cn(classes, target.props.className) } as ChildProps,
      <>
        {render ? (children ?? target.props.children) : target.props.children}
        {layer}
      </>
    )
  }

  return (
    <button type={type ?? "button"} {...shared} className={classes}>
      {children}
      {layer}
    </button>
  )
}
