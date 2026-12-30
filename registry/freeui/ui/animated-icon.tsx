"use client"

import * as React from "react"
import { motion, useAnimationControls, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/** What starts an icon's motion. */
export type IconTrigger = "hover" | "loop" | "none"

export type AnimatedIconProps = Omit<
  React.ComponentProps<"svg">,
  "ref" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
> & {
  /** Width and height in px or any CSS length. */
  size?: number | string
  /** Stroke width in the 24-unit grid. */
  strokeWidth?: number
  /**
   * hover: plays when the pointer is over the nearest link, button, tab or menu item around it (or an
   * element with data-icon-trigger), or when that has keyboard focus. loop: plays over and over, for a
   * state such as loading. none: only the animate prop plays it.
   */
  trigger?: IconTrigger
  /** Plays the motion while true, whatever the trigger. */
  animate?: boolean
  ref?: React.Ref<SVGSVGElement>
}

/** The pause between two plays of a looping icon, in ms. */
const LOOP_REST = 400

const subscribeNothing = () => () => {}

/** The element around an icon that plays it: a control people point at or focus. */
const TRIGGER =
  "a,button,summary,label,[role=button],[role=link],[role=menuitem],[role=tab],[role=option],[data-icon-trigger]"

/**
 * The shell every FreeUI icon draws in: Lucide's 24-unit grid and stroke, set in currentColor. The
 * shapes inside are motion elements with `normal` and `animate` variants; this switches between
 * them, so an icon file holds only its shapes and how they move.
 */
export function AnimatedIcon({
  size = 24,
  strokeWidth = 2,
  trigger = "hover",
  animate,
  className,
  children,
  style,
  ref,
  ...props
}: AnimatedIconProps) {
  const rootRef = React.useRef<SVGSVGElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const reduce = useReducedMotion()
  const [hovered, setHovered] = React.useState(false)
  const labelled =
    props["aria-label"] !== undefined ||
    props["aria-labelledby"] !== undefined ||
    props.role === "img"

  React.useEffect(() => {
    const svg = rootRef.current
    if (trigger !== "hover" || !svg) return
    const host: HTMLElement | SVGSVGElement = svg.parentElement?.closest<HTMLElement>(TRIGGER) ?? svg
    const enter = (event: Event) => {
      if (!(event instanceof PointerEvent)) return
      if (event.pointerType === "mouse" || event.pointerType === "pen") setHovered(true)
    }
    const leave = () => setHovered(false)
    // Keyboard focus plays it too; a click's focus does not, or it would play twice.
    const focus = () => {
      if (host.matches(":focus-visible")) setHovered(true)
    }
    host.addEventListener("pointerenter", enter)
    host.addEventListener("pointerleave", leave)
    host.addEventListener("focusin", focus)
    host.addEventListener("focusout", leave)
    return () => {
      host.removeEventListener("pointerenter", enter)
      host.removeEventListener("pointerleave", leave)
      host.removeEventListener("focusin", focus)
      host.removeEventListener("focusout", leave)
    }
  }, [trigger])

  // The server cannot know the reduced-motion setting, so nothing plays in its HTML or while React
  // hydrates it, or a loop would hydrate as playing for people who turned motion off.
  const hydrated = React.useSyncExternalStore(subscribeNothing, () => true, () => false)
  // Reduced motion keeps every icon at rest: the shape already says what it means.
  const playing =
    hydrated && !reduce && (animate ?? (trigger === "loop" || (trigger === "hover" && hovered)))
  const looping = playing && trigger === "loop" && animate === undefined

  // Controls rather than a variant label, so a loop can play its motion again and again.
  const controls = useAnimationControls()
  React.useEffect(() => {
    let stopped = false
    async function play() {
      do {
        await controls.start("animate")
        if (!looping || stopped) return
        await new Promise((resolve) => setTimeout(resolve, LOOP_REST))
        if (stopped) return
        controls.set("normal")
      } while (!stopped)
    }
    if (playing) void play()
    else void controls.start("normal")
    return () => {
      stopped = true
    }
  }, [controls, playing, looping])

  return (
    <motion.svg
      ref={rootRef}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={labelled ? undefined : true}
      data-animating={playing || undefined}
      initial={false}
      animate={controls}
      className={cn("shrink-0 overflow-visible", className)}
      style={style as React.ComponentProps<typeof motion.svg>["style"]}
      {...(props as React.ComponentProps<typeof motion.svg>)}
    >
      {children}
    </motion.svg>
  )
}
