"use client"

import * as React from "react"
import { motion, useReducedMotion, useSpring } from "motion/react"

import { cn } from "@/lib/utils"

export interface CursorFollowerProps extends React.ComponentProps<"div"> {
  /**
   * Where the follower lives. "container" follows the pointer only inside this element.
   * "page" follows it anywhere in the window, so wrap the page's content with it once.
   */
  scope?: "container" | "page"
  /** Also hide the system cursor over this element. Off by default: the follower then sits beside the real cursor. */
  hideCursor?: boolean
}

// Softer than the interaction spring, so the dot trails the cursor a little instead of sticking to it.
const FOLLOW = { stiffness: 260, damping: 28, mass: 0.6 }
const MORPH = { type: "spring", stiffness: 400, damping: 32 } as const
const DOT = 10
const RING = 56
const LABELLED = 72

type Target = { label: string } | null

/**
 * A small dot that trails the mouse on a soft spring and grows into a ring over any element with a
 * data-cursor attribute, showing the attribute's text as a label, such as data-cursor="View".
 * Mouse only: touch and reduced-motion users see nothing extra, and the system cursor stays unless hideCursor is set.
 */
export function CursorFollower({
  scope = "container",
  hideCursor = false,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ref,
  ...props
}: CursorFollowerProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const shownRef = React.useRef(false)
  const [shown, setShown] = React.useState(false)
  const [target, setTarget] = React.useState<Target>(null)
  const x = useSpring(0, FOLLOW)
  const y = useSpring(0, FOLLOW)

  const track = React.useCallback(
    (event: PointerEvent | React.PointerEvent) => {
      const root = rootRef.current
      if (!root || event.pointerType !== "mouse") {
        shownRef.current = false
        setShown(false)
        return
      }
      let left = event.clientX
      let top = event.clientY
      if (scope === "container") {
        const rect = root.getBoundingClientRect()
        left -= rect.left
        top -= rect.top
      }
      // Arrive where the cursor is instead of flying in from the corner.
      if (!shownRef.current) {
        x.jump(left)
        y.jump(top)
      } else {
        x.set(left)
        y.set(top)
      }
      shownRef.current = true
      setShown(true)

      const element =
        event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]") : null
      const label =
        element && (scope === "page" || root.contains(element))
          ? (element.dataset.cursor ?? "")
          : null
      setTarget((current) =>
        label === null ? null : current?.label === label ? current : { label }
      )
    },
    [scope, x, y]
  )

  const hide = React.useCallback(() => {
    shownRef.current = false
    setShown(false)
    setTarget(null)
  }, [])

  // A scroll moves the content under a still cursor, so in a container the dot rests until the cursor moves again.
  React.useEffect(() => {
    if (scope !== "container") return
    const scroll = () => {
      if (shownRef.current) hide()
    }
    window.addEventListener("scroll", scroll, { passive: true, capture: true })
    return () => window.removeEventListener("scroll", scroll, { capture: true })
  }, [scope, hide])

  // Page scope listens on the whole document, not just this element's box.
  React.useEffect(() => {
    if (scope !== "page") return
    const out = (event: PointerEvent) => {
      if (!event.relatedTarget) hide()
    }
    document.addEventListener("pointermove", track, { passive: true })
    document.addEventListener("pointerout", out)
    window.addEventListener("blur", hide)
    return () => {
      document.removeEventListener("pointermove", track)
      document.removeEventListener("pointerout", out)
      window.removeEventListener("blur", hide)
    }
  }, [scope, track, hide])

  const visible = shown && !reduce
  const size = target ? (target.label ? LABELLED : RING) : DOT

  const follower = (
    <motion.div
      aria-hidden
      className={cn(
        "pointer-events-none top-0 left-0 z-50 transition-opacity duration-200 motion-reduce:transition-none",
        scope === "page" ? "fixed" : "absolute",
        visible ? "opacity-100" : "opacity-0"
      )}
      style={{ x, y }}
    >
      <motion.div
        className={cn(
          "flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full",
          target && !target.label
            ? "border-primary bg-primary/10 border-2"
            : "bg-primary text-primary-foreground text-xs font-medium whitespace-nowrap"
        )}
        initial={false}
        animate={{ width: size, height: size }}
        transition={reduce ? { duration: 0 } : MORPH}
      >
        {target?.label ? (
          <motion.span
            key={target.label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.2, delay: reduce ? 0 : 0.08 }}
          >
            {target.label}
          </motion.span>
        ) : null}
      </motion.div>
    </motion.div>
  )

  return (
    <div
      ref={rootRef}
      data-slot="cursor-follower"
      className={cn(
        scope === "container" && "relative",
        hideCursor && visible && "cursor-none [&_*]:cursor-none",
        className
      )}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (scope === "container") track(event)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (scope === "container") hide()
      }}
      {...props}
    >
      {children}
      {scope === "page" ? (
        follower
      ) : (
        // Clipped to the box, so the ring near an edge never widens the page.
        <div aria-hidden className="pointer-events-none absolute inset-0 z-50 overflow-clip">
          {follower}
        </div>
      )}
    </div>
  )
}
