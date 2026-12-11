"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { animate, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface SplitViewProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What there is to open, such as the messages in an inbox. */
  list: React.ReactNode
  /** What is open. Give it a key, and each starts at its top. */
  detail: React.ReactNode
  /** On a phone, whether the detail is the one showing. Side by side, both are. */
  open: boolean
  /** Called with false on the way back to the list. */
  onOpenChange: (open: boolean) => void
  /** On a phone, the button that goes back to the list. */
  backLabel?: string
  /** Names the list for screen readers. */
  listLabel?: string
  /** Names the detail for screen readers. */
  detailLabel?: string
  /** Width of the list side by side, in px, until someone drags its edge. */
  defaultSize?: number
  minSize?: number
  maxSize?: number
  /** Whether the edge between the two can be dragged. */
  resizable?: boolean
}

/** A touch that began at the edge of the detail, and may be a swipe back. */
type Swipe = {
  id: number
  x: number
  y: number
  width: number
  /** 1 where text runs from left to right, -1 where it runs from right to left. */
  way: 1 | -1
  /** How far it has gone, in px, and how fast at last, in px a ms. */
  far: number
  speed: number
  time: number
  going: boolean
}

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const
/** How far an arrow key moves the edge, in px. */
const STEP = 16
/** Width that is left to the detail, in px, however wide the list is dragged. */
const REST = 288
/** How near the edge of the detail a swipe back begins, in px. */
const START = 32
/** How far a touch moves, in px, before it is a swipe rather than a tap. */
const SLOP = 8
/** A swipe faster than this goes back however far it went, in px a ms. */
const FLICK = 0.4

// On a phone the two lie on each other, and whichever shows slides over. What is away is hidden,
// and so out of reach of keys and screen readers: only once it has slid out, but shown at once, as
// focus goes there.
const here = "motion-safe:@max-2xl/split:[transition:translate_350ms_cubic-bezier(0.22,1,0.36,1)]"
const away =
  "@max-2xl/split:invisible motion-safe:@max-2xl/split:[transition:translate_350ms_cubic-bezier(0.22,1,0.36,1),visibility_0s_350ms]"

/** Whether there is more in it than it can show at once. */
const isLong = (element: Element) => element.scrollHeight > element.clientHeight
const isRtl = (element: Element) => getComputedStyle(element).direction === "rtl"
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/**
 * A list beside what is open in it, as in a mail app. Where its own box is wide enough they are side
 * by side, with an edge between them to drag. On a phone one of them shows, opening slides to the
 * detail, and a button or a swipe from the edge slides back. Each side scrolls by itself.
 */
export function SplitView({
  list,
  detail,
  open,
  onOpenChange,
  backLabel = "Back",
  listLabel = "List",
  detailLabel = "Details",
  defaultSize = 360,
  minSize = 260,
  maxSize = 560,
  resizable = true,
  className,
  ...props
}: SplitViewProps) {
  const id = React.useId()
  const reduce = useReducedMotion()
  const [size, setSize] = React.useState(defaultSize)
  const [dragging, setDragging] = React.useState(false)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLElement>(null)
  const detailRef = React.useRef<HTMLElement>(null)
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const backRef = React.useRef<HTMLButtonElement>(null)
  // What was used last in the list, which gets focus back.
  const last = React.useRef<HTMLElement | null>(null)
  // While the edge is dragged, what to add to where the pointer is to get the width, in px.
  const grip = React.useRef<number | null>(null)
  const swipe = React.useRef<Swipe | null>(null)
  const spring = React.useRef<{ stop: () => void } | null>(null)

  // ── The edge

  /** How wide the list may be in the box as it is. */
  function limit(width: number) {
    const room = (bodyRef.current?.offsetWidth ?? Infinity) - REST
    return Math.round(clamp(width, minSize, Math.max(minSize, Math.min(maxSize, room))))
  }

  function resize(width: number) {
    spring.current?.stop()
    // Drawn now rather than in a later task, so that the edge keeps up with the pointer.
    flushSync(() => setSize(limit(width)))
  }

  function springTo(width: number) {
    const to = limit(width)
    if (reduce) return resize(to)
    spring.current?.stop()
    spring.current = animate(size, to, { ...SPRING, onUpdate: setSize })
  }

  function onEdgeDown(event: React.PointerEvent<HTMLDivElement>) {
    const pane = listRef.current
    if (!pane || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const way = isRtl(pane) ? -1 : 1
    grip.current = pane.offsetWidth - event.clientX * way
    setDragging(true)
  }

  function onEdgeMove(event: React.PointerEvent<HTMLDivElement>) {
    if (grip.current === null) return
    resize(grip.current + event.clientX * (isRtl(event.currentTarget) ? -1 : 1))
  }

  function onEdgeUp() {
    grip.current = null
    setDragging(false)
  }

  function onEdgeKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const now = listRef.current?.offsetWidth ?? size
    const step = isRtl(event.currentTarget) ? -STEP : STEP
    const to: Record<string, number> = {
      ArrowLeft: now - step,
      ArrowRight: now + step,
      Home: minSize,
      End: maxSize,
    }
    const next = to[event.key]
    if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    resize(next)
  }

  React.useEffect(() => () => spring.current?.stop(), [])

  // ── On a phone

  /** Whether one of the two shows, as on a phone. Only then is there a way back. */
  const isNarrow = () => Boolean(backRef.current?.getClientRects().length)

  // Focus goes along: to the detail as it opens, and back to what was used last in the list.
  const wasOpen = React.useRef(open)
  React.useLayoutEffect(() => {
    if (wasOpen.current === open) return
    wasOpen.current = open
    const focused = document.activeElement
    const elsewhere = focused && focused !== document.body && !bodyRef.current?.contains(focused)
    // Something in the detail may have taken focus already, such as a field.
    const isThere = open && detailRef.current?.contains(focused)
    if (elsewhere || isThere || !isNarrow()) return
    const scroller = scrollerRef.current
    // To what scrolls, so that the arrow keys scroll it. React has yet to make it focusable.
    if (scroller && isLong(scroller)) scroller.tabIndex = 0
    const inDetail = scroller?.tabIndex === 0 ? scroller : detailRef.current
    const target = open ? inDetail : last.current?.isConnected ? last.current : listRef.current
    target?.focus({ preventScroll: true })
  }, [open])

  // With more of the detail than fits, the keys need to get to what scrolls it. Safari's Tab does not by itself.
  const [scrolls, setScrolls] = React.useState(false)
  React.useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const observer = new ResizeObserver(() => setScrolls(isLong(scroller)))
    for (const element of [scroller, ...scroller.children]) observer.observe(element)
    return () => observer.disconnect()
  }, [detail])

  function onSwipeStart(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" || !event.isPrimary || !open || !isNarrow()) return
    // With another one open in the detail, the swipe is for that.
    const nearest = (event.target as Element).closest("[data-slot='split-view'][data-open='true']")
    if (nearest !== bodyRef.current?.parentElement) return
    const { left, right, width } = event.currentTarget.getBoundingClientRect()
    const way = isRtl(event.currentTarget) ? -1 : 1
    const inside = way === 1 ? event.clientX - left : right - event.clientX
    if (inside > START) return
    const { pointerId, clientX, clientY, timeStamp } = event
    swipe.current = {
      id: pointerId,
      x: clientX,
      y: clientY,
      width,
      way,
      far: 0,
      speed: 0,
      time: timeStamp,
      going: false,
    }
  }

  function onSwipeMove(event: React.PointerEvent<HTMLElement>) {
    const now = swipe.current
    const [under, over] = [listRef.current, detailRef.current]
    if (!now || !under || !over || event.pointerId !== now.id) return
    const far = (event.clientX - now.x) * now.way
    if (!now.going) {
      const tall = Math.abs(event.clientY - now.y)
      if (tall > SLOP && tall > far) swipe.current = null
      if (far < SLOP || tall > far) return
      now.going = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    const time = Math.max(1, event.timeStamp - now.time)
    now.speed = (far - now.far) / time
    now.time = event.timeStamp
    now.far = clamp(far, 0, now.width)
    over.style.transition = under.style.transition = "none"
    over.style.translate = `${now.far * now.way}px`
    under.style.translate = `${-25 * (1 - now.far / now.width) * now.way}%`
    under.style.visibility = "visible"
  }

  function onSwipeEnd(event: React.PointerEvent<HTMLElement>) {
    const done = swipe.current
    if (!done || event.pointerId !== done.id) return
    swipe.current = null
    if (!done.going) return
    const goes = done.speed > FLICK || (done.far > done.width * 0.4 && done.speed > -FLICK)
    if (goes && event.type === "pointerup") flushSync(() => onOpenChange(false))
    // From where the finger let go, the two slide to where they belong.
    for (const pane of [listRef.current, detailRef.current]) {
      if (pane) pane.style.transition = pane.style.translate = pane.style.visibility = ""
    }
  }

  // ── Both

  // Each is a container, so what is in it can go by its width.
  const pane = "@container col-start-1 row-start-1 min-h-0 min-w-0 bg-inherit outline-none"
  // The browser scrolls up and down, and leaves a swipe back to us.
  const swipeable = "@max-2xl/split:touch-pan-y @max-2xl/split:touch-pinch-zoom"

  return (
    <div
      data-slot="split-view"
      data-open={open}
      className={cn("@container/split h-full w-full min-w-0 bg-background", className)}
      {...props}
    >
      <div
        ref={bodyRef}
        style={{ "--list": `${size}px` } as React.CSSProperties}
        className="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-clip rounded-[inherit] bg-inherit @2xl/split:flex"
      >
        <section
          ref={listRef}
          id={`${id}list`}
          tabIndex={-1}
          aria-label={listLabel}
          data-slot="split-view-list"
          onFocus={(event) => {
            if (event.target !== event.currentTarget) last.current = event.target
          }}
          // Safari does not focus a button that is pressed.
          onClickCapture={(event) => {
            const target = (event.target as Element).closest<HTMLElement>("a[href], button, input, [tabindex]")
            if (target && target !== event.currentTarget) last.current = target
          }}
          className={cn(
            pane,
            "overflow-y-auto @2xl/split:w-[min(var(--list),100%_-_288px)] @2xl/split:shrink-0",
            // As it may be in the detail of another.
            swipeable,
            open ? cn(away, "@max-2xl/split:-translate-x-1/4 @max-2xl/split:rtl:translate-x-1/4") : here
          )}
        >
          {list}
        </section>
        {resizable ? (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label={`Resize ${listLabel}`}
            aria-controls={`${id}list`}
            aria-valuenow={Math.round(size)}
            aria-valuemin={minSize}
            aria-valuemax={maxSize}
            tabIndex={0}
            data-slot="split-view-edge"
            data-dragging={dragging || undefined}
            onPointerDown={onEdgeDown}
            onPointerMove={onEdgeMove}
            onPointerUp={onEdgeUp}
            onLostPointerCapture={onEdgeUp}
            onKeyDown={onEdgeKeyDown}
            onDoubleClick={() => springTo(defaultSize)}
            className={cn(
              "relative z-10 w-px shrink-0 cursor-col-resize touch-none bg-border outline-none select-none @max-2xl/split:hidden forced-colors:bg-[CanvasText]",
              // What there is to take hold of is wider than what is seen, away from the list's scrollbar.
              "after:absolute after:inset-y-0 after:-start-0.5 after:-end-2 pointer-coarse:after:-start-3 pointer-coarse:after:-end-8",
              "before:absolute before:-inset-x-px before:inset-y-0 before:scale-x-0 before:bg-border before:transition-transform before:duration-150 motion-reduce:before:transition-none",
              "hover:before:scale-x-100",
              "focus-visible:before:scale-x-100 focus-visible:before:bg-primary forced-colors:focus-visible:before:bg-[Highlight]",
              "data-dragging:before:scale-x-100 data-dragging:before:bg-primary"
            )}
          />
        ) : (
          <div aria-hidden className="w-px shrink-0 bg-border @max-2xl/split:hidden forced-colors:bg-[CanvasText]" />
        )}
        <section
          ref={detailRef}
          tabIndex={-1}
          aria-label={detailLabel}
          data-slot="split-view-detail"
          onPointerDown={onSwipeStart}
          onPointerMove={onSwipeMove}
          onPointerUp={onSwipeEnd}
          onPointerCancel={onSwipeEnd}
          className={cn(
            pane,
            "flex flex-col @max-2xl/split:shadow-[-1px_0_var(--border)] @max-2xl/split:rtl:shadow-[1px_0_var(--border)] @2xl/split:flex-1",
            open ? here : cn(away, "@max-2xl/split:translate-x-full @max-2xl/split:rtl:-translate-x-full")
          )}
        >
          <div className={cn("flex shrink-0 border-b px-1.5 @2xl/split:hidden", swipeable)}>
            <button
              ref={backRef}
              type="button"
              onClick={() => onOpenChange(false)}
              className="inline-flex h-11 items-center gap-1 rounded-lg ps-2 pe-3 text-sm font-medium outline-none hover:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 rtl:-scale-x-100">
                <path
                  d="M10 4 6 8l4 4"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {backLabel}
            </button>
          </div>
          <div
            key={React.isValidElement(detail) ? detail.key : undefined}
            ref={scrollerRef}
            role={scrolls ? "group" : undefined}
            aria-label={scrolls ? detailLabel : undefined}
            tabIndex={scrolls ? 0 : undefined}
            className={cn(
              "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset @max-2xl/split:focus-visible:ring-0",
              swipeable
            )}
          >
            {detail}
          </div>
        </section>
      </div>
    </div>
  )
}
