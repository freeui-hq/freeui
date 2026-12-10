"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

// Motion owns these event names on motion elements, so the native versions are left out.
type CardDivProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
>

export interface FlipCardProps extends CardDivProps {
  /** The side people see first. */
  front: React.ReactNode
  /** The other side. Links and buttons on it only take focus while it faces up. */
  back: React.ReactNode
  /** Turn over on a click anywhere on the card, or while the mouse rests on it. The corner button always works. */
  flipOn?: "click" | "hover"
  /** Controlled: true shows the back. */
  flipped?: boolean
  defaultFlipped?: boolean
  onFlippedChange?: (flipped: boolean) => void
  /** Accessible name of the corner button. */
  label?: string
}

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const
const INTERACTIVE = "a, button, input, select, textarea, label, [role='button'], [tabindex]:not([tabindex='-1'])"

/**
 * A card with two sides that turns over in 3D, on click or on hover, with a corner button for
 * keyboard and touch. Only the side facing up can be read or focused. Reduced motion swaps the
 * sides without turning.
 */
export function FlipCard({
  front,
  back,
  flipOn = "click",
  flipped: flippedProp,
  defaultFlipped = false,
  onFlippedChange,
  label = "Turn the card over",
  className,
  onClick,
  onPointerEnter,
  onPointerLeave,
  ...props
}: FlipCardProps) {
  const [internal, setInternal] = React.useState(defaultFlipped)
  const flipped = flippedProp ?? internal
  const reduce = useReducedMotion()

  function set(next: boolean) {
    if (next === flipped) return
    if (flippedProp === undefined) setInternal(next)
    onFlippedChange?.(next)
  }

  return (
    <div
      data-slot="flip-card"
      data-flipped={flipped || undefined}
      onClick={(event) => {
        onClick?.(event)
        // Clicks on the card's own links and buttons do their own job.
        if (flipOn !== "click" || event.defaultPrevented || (event.target as Element).closest(INTERACTIVE)) return
        set(!flipped)
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (flipOn === "hover" && event.pointerType === "mouse") set(true)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (flipOn === "hover" && event.pointerType === "mouse") set(false)
      }}
      className={cn("relative perspective-distant", flipOn === "click" && "cursor-pointer", className)}
      {...props}
    >
      <motion.div
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : SPRING}
        className="grid size-full transform-3d"
      >
        <div inert={flipped} aria-hidden={flipped || undefined} className="col-start-1 row-start-1 backface-hidden">
          {front}
        </div>
        <div inert={!flipped} aria-hidden={!flipped || undefined} className="col-start-1 row-start-1 rotate-y-180 backface-hidden">
          {back}
        </div>
      </motion.div>
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={label}
        onClick={() => set(!flipped)}
        className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-full border bg-background/80 text-muted-foreground shadow-xs backdrop-blur transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
          <path
            d="M2.5 6.5A5.5 5.5 0 0 1 12.2 4M13.5 9.5A5.5 5.5 0 0 1 3.8 12M12.5 1.5v3h-3M3.5 14.5v-3h3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}
