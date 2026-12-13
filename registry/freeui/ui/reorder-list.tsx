"use client"

import * as React from "react"
import { Reorder, useDragControls, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/** What the list says to screen readers. Positions count from 1. */
export interface ReorderListMessages {
  /** The handle's name. */
  handle: (label: string) => string
  /** How to move a row with the keyboard, read after the handle's name. */
  instructions: string
  pickedUp: (label: string, position: number, total: number) => string
  moved: (label: string, position: number, total: number) => string
  dropped: (label: string, position: number, total: number) => string
  cancelled: (label: string, position: number, total: number) => string
}

const defaultMessages: ReorderListMessages = {
  handle: (label) => `Move ${label}`,
  instructions:
    "Press Space to pick up, the arrow keys to move, Space again to drop and Escape to cancel.",
  pickedUp: (label, position, total) => `Picked up ${label}, position ${position} of ${total}.`,
  moved: (label, position, total) => `${label}, position ${position} of ${total}.`,
  dropped: (label, position, total) => `Dropped ${label} at position ${position} of ${total}.`,
  cancelled: (label, position, total) =>
    `Cancelled. ${label} is back at position ${position} of ${total}.`,
}

export interface ReorderListProps<T> extends Omit<
  React.ComponentProps<"div">,
  "children" | "onReorder"
> {
  /** The items, in order. Each must be unique. */
  values: T[]
  /** Called with the new order on every step of a move, by pointer or keyboard. */
  onReorder: (values: T[]) => void
  /** What goes in each row, after the handle. */
  children: (item: T, index: number) => React.ReactNode
  /** The item's name, read out as it moves. Defaults to String(item). */
  getLabel?: (item: T) => string
  /** A stable key for the item. Defaults to its label. */
  getKey?: (item: T) => React.Key
  /** Classes for each row, merged last. */
  itemClassName?: string
  /** What screen readers hear, to translate it. */
  messages?: Partial<ReorderListMessages>
}

// The row a pointer drags, or one picked up with the keyboard, rises a little off the list.
const variants = {
  rest: { scale: 1, boxShadow: "0 0px 0px -12px rgb(0 0 0 / 0)" },
  lifted: { scale: 1.02, boxShadow: "0 14px 28px -12px rgb(0 0 0 / 0.3)" },
}
const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const

/**
 * A vertical list people put in order by dragging a row's handle. With the keyboard: focus a
 * handle, press Space to pick the row up, move it with the arrow keys (Home and End go to either
 * end), and press Space or Enter to drop it or Escape to put it back. Each step is read out.
 */
export function ReorderList<T>({
  values,
  onReorder,
  children,
  getLabel = String,
  getKey,
  itemClassName,
  messages: messagesProp,
  className,
  ...props
}: ReorderListProps<T>) {
  const reduce = useReducedMotion()
  const id = React.useId()
  const messages = { ...defaultMessages, ...messagesProp }
  const keyOf = getKey ?? getLabel
  // The row picked up with the keyboard, and the order to go back to on Escape.
  const [grab, setGrab] = React.useState<{ key: React.Key; from: T[] } | null>(null)
  const [message, setMessage] = React.useState("")
  const handles = React.useRef(new Map<React.Key, HTMLButtonElement>())
  const total = values.length

  // React keeps the focus on a handle as its row moves, but if anything takes it, give it back.
  React.useLayoutEffect(() => {
    if (!grab) return
    const handle = handles.current.get(grab.key)
    if (handle && document.activeElement !== handle) handle.focus({ preventScroll: true })
  }, [grab, values])

  function move(item: T, from: number, to: number) {
    const next = values.slice()
    next.splice(from, 1)
    next.splice(to, 0, item)
    onReorder(next)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, item: T, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const key = keyOf(item)
    const label = getLabel(item)
    const drop = event.key === " " || event.key === "Enter"

    if (!grab || grab.key !== key) {
      if (!drop) return
      event.preventDefault()
      if (event.repeat) return
      setGrab({ key, from: values })
      setMessage(messages.pickedUp(label, index + 1, total))
      return
    }

    if (drop) {
      event.preventDefault()
      if (event.repeat) return
      setGrab(null)
      setMessage(messages.dropped(label, index + 1, total))
    } else if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      const back = grab.from.indexOf(item)
      if (back > -1 && back !== index) move(item, index, back)
      setGrab(null)
      setMessage(messages.cancelled(label, (back > -1 ? back : index) + 1, total))
    } else {
      const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: total - 1 }[event.key]
      if (to === undefined) return
      event.preventDefault()
      if (to < 0 || to >= total || to === index) return
      move(item, index, to)
      setMessage(messages.moved(label, to + 1, total))
    }
  }

  return (
    <div data-slot="reorder-list" className={cn(className)} {...props}>
      <Reorder.Group
        axis="y"
        values={values}
        onReorder={onReorder}
        // gap-* on the root spaces the rows.
        style={{ gap: "inherit" }}
        className="flex flex-col gap-2"
      >
        {values.map((item, index) => {
          const key = keyOf(item)
          return (
            <ReorderRow
              key={key}
              item={item}
              grabbed={grab?.key === key}
              reduce={!!reduce}
              className={itemClassName}
              handleLabel={messages.handle(getLabel(item))}
              describedBy={`${id}-instructions`}
              handleRef={(element) => {
                if (element) handles.current.set(key, element)
                else handles.current.delete(key)
              }}
              onHandleKeyDown={(event) => handleKeyDown(event, item, index)}
              onHandleBlur={() => {
                // Focus leaving a picked-up row drops it where it is.
                if (grab?.key !== key) return
                setGrab(null)
                setMessage(messages.dropped(getLabel(item), index + 1, total))
              }}
              onDropped={() => {
                const position = values.indexOf(item) + 1
                setMessage(messages.dropped(getLabel(item), position, total))
              }}
            >
              {children(item, index)}
            </ReorderRow>
          )
        })}
      </Reorder.Group>
      <p id={`${id}-instructions`} hidden>
        {messages.instructions}
      </p>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {message}
      </div>
    </div>
  )
}

interface ReorderRowProps<T> {
  item: T
  grabbed: boolean
  reduce: boolean
  className?: string
  handleLabel: string
  describedBy: string
  handleRef: (element: HTMLButtonElement | null) => void
  onHandleKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void
  onHandleBlur: () => void
  onDropped: () => void
  children: React.ReactNode
}

function ReorderRow<T>({
  item,
  grabbed,
  reduce,
  className,
  handleLabel,
  describedBy,
  handleRef,
  onHandleKeyDown,
  onHandleBlur,
  onDropped,
  children,
}: ReorderRowProps<T>) {
  const controls = useDragControls()
  const [dragging, setDragging] = React.useState(false)
  const lifted = dragging || grabbed

  return (
    <Reorder.Item
      value={item}
      // Only the handle starts a drag, so text and buttons in the row work as usual.
      dragListener={false}
      dragControls={controls}
      // The handle takes the focus, not the row.
      tabIndex={undefined}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => {
        setDragging(false)
        onDropped()
      }}
      initial={false}
      animate={lifted ? "lifted" : "rest"}
      variants={variants}
      transition={reduce ? { duration: 0 } : SPRING}
      data-grabbed={lifted || undefined}
      className={cn(
        "bg-card text-card-foreground relative flex items-center gap-2 rounded-lg border p-1.5 pr-3",
        // Above its neighbours while it passes them. Motion sets z-index inline, hence the !.
        lifted && "z-10!",
        className
      )}
    >
      <button
        ref={handleRef}
        type="button"
        aria-label={handleLabel}
        aria-describedby={describedBy}
        aria-pressed={grabbed}
        onPointerDown={(event) => {
          event.preventDefault()
          controls.start(event)
        }}
        onKeyDown={onHandleKeyDown}
        onBlur={onHandleBlur}
        className={cn(
          "text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-md transition-colors outline-none select-none focus-visible:ring-[3px] active:cursor-grabbing pointer-coarse:size-10",
          grabbed && "bg-muted text-foreground"
        )}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
          <circle cx="9" cy="6" r="1.5" />
          <circle cx="15" cy="6" r="1.5" />
          <circle cx="9" cy="12" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="18" r="1.5" />
          <circle cx="15" cy="18" r="1.5" />
        </svg>
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  )
}
