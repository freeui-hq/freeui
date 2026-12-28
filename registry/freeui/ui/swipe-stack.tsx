"use client"

import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "motion/react"

import { cn } from "@/lib/utils"

export type SwipeDirection = "left" | "right"

export interface SwipeStackCard {
  id: string
  /** What the card is called, for screen readers and the announcement after a swipe. */
  label: string
  content: React.ReactNode
}

export interface SwipeStackProps extends Omit<React.ComponentProps<"div">, "children"> {
  cards: SwipeStackCard[]
  /** Called once per card, after it has left the stack. */
  onSwipe?: (id: string, direction: SwipeDirection) => void
  /** The word for a swipe to the left, on its button, its badge and in the announcement. */
  leftLabel?: string
  /** The word for a swipe to the right. */
  rightLabel?: string
  /** Shown once every card is gone. */
  empty?: React.ReactNode
  /** Classes for each card's frame, such as a fixed height. */
  cardClassName?: string
}

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** How far, in px, a card must be dragged to leave on release. A fast flick also counts. */
const THRESHOLD = 100
const FLICK = 500
/** Where a leaving card ends, and where it has faded out by. */
const FLY = 360
const DEPTH = 3

/**
 * A stack of cards to sort by swiping the top one left or right, with the next card rising to take its place.
 * The buttons and the left and right arrow keys do the same, and each result is announced politely.
 */
export function SwipeStack({
  cards,
  onSwipe,
  leftLabel = "Skip",
  rightLabel = "Keep",
  empty = "All done.",
  cardClassName,
  className,
  ...props
}: SwipeStackProps) {
  const reduce = useReducedMotion()
  const [index, setIndex] = React.useState(0)
  const [message, setMessage] = React.useState("")
  const busy = React.useRef(false)
  const refocus = React.useRef(false)
  const stackRef = React.useRef<HTMLDivElement>(null)
  const hintId = React.useId()

  // One value drives the whole stack: the top card's offset. The cards below read how close it is to leaving.
  const x = useMotionValue(0)
  const progress = useTransform(x, (value) => Math.min(Math.abs(value) / THRESHOLD, 1))

  const visible = cards.slice(index, index + DEPTH + 1)
  const top = visible[0]

  // The next card takes the top once the leaving one is gone from the DOM, before the browser paints.
  React.useLayoutEffect(() => {
    x.jump(0)
    busy.current = false
    if (!refocus.current) return
    refocus.current = false
    stackRef.current?.querySelector<HTMLElement>("[data-top]")?.focus()
  }, [index, x])

  async function swipe(direction: SwipeDirection) {
    if (!top || busy.current) return
    busy.current = true
    // Keep keyboard focus on the stack when the card that had it leaves.
    const card = stackRef.current?.querySelector("[data-top]")
    // After the last card the buttons are disabled, so focus on them moves to the empty state too.
    const active = document.activeElement
    const last = index === cards.length - 1
    const hadFocus =
      (!!card && card === active) || (last && !!stackRef.current?.parentElement?.contains(active))
    const sign = direction === "left" ? -1 : 1
    if (reduce) x.jump(sign * FLY)
    else await animate(x, sign * FLY, { ...SPRING, velocity: x.getVelocity() || sign * 800 })
    refocus.current = hadFocus
    const left = cards.length - index - 1
    setIndex(index + 1)
    setMessage(
      `${direction === "left" ? leftLabel : rightLabel}: ${top.label}. ${left === 0 ? "No cards left." : `${left} left.`}`
    )
    onSwipe?.(top.id, direction)
  }

  function handleDragEnd(_: PointerEvent, info: PanInfo) {
    const { offset, velocity } = info
    if (offset.x > THRESHOLD || velocity.x > FLICK) swipe("right")
    else if (offset.x < -THRESHOLD || velocity.x < -FLICK) swipe("left")
    else if (reduce) x.jump(0)
    else animate(x, 0, SPRING)
  }

  return (
    <div
      data-slot="swipe-stack"
      className={cn("flex flex-col items-center gap-4", className)}
      {...props}
    >
      <div ref={stackRef} className="grid w-full overflow-x-clip pb-6">
        {top ? (
          visible
            .map((card, depth) => (
              <StackCard
                key={card.id}
                card={card}
                depth={depth}
                x={x}
                progress={progress}
                reduce={!!reduce}
                hintId={hintId}
                className={cardClassName}
                leftLabel={leftLabel}
                rightLabel={rightLabel}
                onDragEnd={handleDragEnd}
                onKeyDown={(event) => {
                  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                    event.preventDefault()
                    swipe(event.key === "ArrowLeft" ? "left" : "right")
                  }
                }}
              />
            ))
            .reverse()
        ) : (
          // Takes focus when the last card leaves from the keyboard, so focus is not lost to the page.
          <div
            data-top=""
            tabIndex={-1}
            className="text-muted-foreground col-start-1 row-start-1 flex min-h-40 items-center justify-center rounded-2xl border border-dashed p-6 text-center text-sm outline-none"
          >
            {empty}
          </div>
        )}
      </div>
      <div className="flex items-center gap-3">
        <SwipeButton
          direction="left"
          label={leftLabel}
          disabled={!top}
          onClick={() => swipe("left")}
        />
        <SwipeButton
          direction="right"
          label={rightLabel}
          disabled={!top}
          onClick={() => swipe("right")}
        />
      </div>
      <p id={hintId} className="sr-only">
        Press the left arrow to {leftLabel.toLowerCase()} or the right arrow to{" "}
        {rightLabel.toLowerCase()}.
      </p>
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  )
}

function StackCard({
  card,
  depth,
  x,
  progress,
  reduce,
  hintId,
  className,
  leftLabel,
  rightLabel,
  onDragEnd,
  onKeyDown,
}: {
  card: SwipeStackCard
  depth: number
  x: MotionValue<number>
  progress: MotionValue<number>
  reduce: boolean
  hintId: string
  className?: string
  leftLabel: string
  rightLabel: string
  onDragEnd: (event: PointerEvent, info: PanInfo) => void
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void
}) {
  const isTop = depth === 0
  // A card's place in the stack, less how far the top card has gone: it rises as the top one leaves.
  const scale = useTransform(progress, (p) => 1 - 0.05 * Math.max(depth - p, 0))
  const y = useTransform(progress, (p) => 10 * Math.max(depth - p, 0))
  const opacity = useTransform(progress, (p) => Math.min(Math.max(DEPTH - depth + p, 0), 1))
  const rotate = useTransform(x, [-FLY, 0, FLY], reduce ? [0, 0, 0] : [-14, 0, 14])
  const fade = useTransform(x, [-FLY, -THRESHOLD * 1.6, THRESHOLD * 1.6, FLY], [0, 1, 1, 0])
  const rightBadge = useTransform(x, [0, THRESHOLD], [0, 1])
  const leftBadge = useTransform(x, [-THRESHOLD, 0], [1, 0])

  return (
    <motion.div
      data-top={isTop ? "" : undefined}
      role="group"
      aria-roledescription="card"
      aria-label={card.label}
      aria-describedby={isTop ? hintId : undefined}
      aria-hidden={isTop ? undefined : true}
      inert={!isTop}
      tabIndex={isTop ? 0 : -1}
      drag={isTop ? "x" : false}
      dragMomentum={false}
      onDragEnd={isTop ? onDragEnd : undefined}
      onKeyDown={isTop ? onKeyDown : undefined}
      style={
        isTop
          ? { x, rotate, opacity: fade, zIndex: DEPTH + 1, touchAction: "pan-y" }
          : { scale, y, opacity, zIndex: DEPTH - depth }
      }
      className={cn(
        "bg-card text-card-foreground relative col-start-1 row-start-1 origin-bottom rounded-2xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 outline-none select-none",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        isTop && "cursor-grab active:cursor-grabbing",
        className
      )}
    >
      {card.content}
      {isTop ? (
        <>
          <motion.span
            aria-hidden
            style={{ opacity: leftBadge }}
            className="bg-background text-muted-foreground pointer-events-none absolute -top-3 right-4 rounded-full border px-2.5 py-0.5 text-xs font-medium"
          >
            {leftLabel}
          </motion.span>
          <motion.span
            aria-hidden
            style={{ opacity: rightBadge }}
            className="bg-primary text-primary-foreground pointer-events-none absolute -top-3 left-4 rounded-full px-2.5 py-0.5 text-xs font-medium"
          >
            {rightLabel}
          </motion.span>
        </>
      ) : null}
    </motion.div>
  )
}

function SwipeButton({
  direction,
  label,
  ...props
}: { direction: SwipeDirection; label: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors outline-none",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50",
        direction === "left"
          ? "bg-background text-foreground hover:bg-muted shadow-xs dark:bg-input/30 dark:hover:bg-input/50"
          : "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90 border-transparent"
      )}
      {...props}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={cn("size-4", direction === "right" && "order-last")}
      >
        <path d={direction === "left" ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"} />
      </svg>
      {label}
    </button>
  )
}
