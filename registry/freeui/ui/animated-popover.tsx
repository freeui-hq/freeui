"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

type Side = "top" | "right" | "bottom" | "left"
type Align = "start" | "center" | "end"

// The popover owns its ref, id, role and name. Motion owns these event names on motion elements,
// so the native versions are left out.
type PanelProps = Omit<
  React.ComponentProps<"div">,
  "children" | "ref" | "id" | "role" | "popover" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
>

export interface AnimatedPopoverProps extends PanelProps {
  /** The button that opens it. Leave it out when the panel hangs from something else, through `anchor`. */
  trigger?: React.ReactElement
  /** Without a trigger, what the panel hangs from. It is open while there is one. */
  anchor?: Element | null
  /** Names the panel for screen readers. */
  label: string
  /** Controlled: whether it is open. */
  open?: boolean
  /** Uncontrolled: whether it starts open. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Preferred side. Flips to the opposite side when there is no room. */
  side?: Side
  /** Which edge of the trigger it lines up with. */
  align?: Align
  /** What is in it. A function is handed a way to close it. */
  children: React.ReactNode | ((close: () => void) => React.ReactNode)
}

type TriggerProps = {
  onClick?: React.MouseEventHandler<HTMLElement>
  "aria-haspopup"?: "dialog"
  "aria-expanded"?: boolean
  "aria-controls"?: string
}

const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" }
/** Gap between the trigger and the panel, in px. */
const GAP = 8
/** Closest the panel comes to the edge of the window, in px. */
const MARGIN = 8
/** A panel that grows stays on its side while there is this much room there, in px. */
const ENOUGH = 200
const TABBABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']"

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/** Puts the panel beside what it hangs from, on the side with room, and scrolls it when no side has enough. */
function place(panel: HTMLElement, anchor: Element, preferred: Side, align: Align) {
  const from = anchor.getBoundingClientRect()
  const { clientWidth: vw, clientHeight: vh } = document.documentElement
  const width = panel.offsetWidth
  // The full height, also while a max height cuts the panel short.
  const height = panel.scrollHeight + panel.offsetHeight - panel.clientHeight
  const room = { top: from.top, bottom: vh - from.bottom, left: from.left, right: vw - from.right }
  const isUpright = (side: Side) => side === "top" || side === "bottom"
  const fits = (side: Side, least = Infinity) =>
    room[side] >= (isUpright(side) ? Math.min(height, least) : width) + GAP + MARGIN
  const roomier: Side = room.bottom >= room.top ? "bottom" : "top"
  const before = panel.dataset.side as Side | undefined
  const side =
    before && fits(before, ENOUGH)
      ? before
      : ([preferred, OPPOSITE[preferred], roomier].find((each) => fits(each)) ?? roomier)

  const upright = isUpright(side)
  // Start and end swap where text runs from right to left.
  const flip = upright && getComputedStyle(anchor).direction === "rtl"
  const edge = align === "center" ? 0.5 : (align === "end") !== flip ? 1 : 0
  const along = (start: number, size: number, own: number) => start + (size - own) * edge

  const most = upright ? room[side] - GAP - MARGIN : vh - 2 * MARGIN
  const shown = Math.min(height, most)
  const x = upright
    ? clamp(along(from.left, from.width, width), MARGIN, Math.max(MARGIN, vw - width - MARGIN))
    : side === "left"
      ? from.left - GAP - width
      : from.right + GAP
  const y = upright
    ? side === "top"
      ? from.top - GAP - shown
      : from.bottom + GAP
    : clamp(along(from.top, from.height, shown), MARGIN, Math.max(MARGIN, vh - shown - MARGIN))

  panel.dataset.side = side
  Object.assign(panel.style, {
    left: `${Math.round(x)}px`,
    // Above the trigger it is held by its bottom edge, so that it grows upward.
    top: side === "top" ? "auto" : `${Math.round(y)}px`,
    bottom: side === "top" ? `${Math.round(vh - from.top + GAP)}px` : "auto",
    maxHeight: `${Math.max(0, Math.floor(most))}px`,
    // It grows from the edge that faces the trigger, at its middle.
    transformOrigin: upright
      ? `${Math.round(clamp(from.left + from.width / 2 - x, 0, width))}px ${side === "top" ? "100%" : "0%"}`
      : `${side === "left" ? "100%" : "0%"} ${Math.round(clamp(from.top + from.height / 2 - y, 0, shown))}px`,
  })
}

/**
 * React hands events on to whatever the trigger sits in, such as a card that opens when it is
 * pressed. They are not meant for it. The page itself still hears them.
 */
function keepIn(event: React.SyntheticEvent) {
  event.isPropagationStopped = () => true
}

interface PanelBodyProps extends PanelProps {
  id: string
  label: string
  anchor?: Element | null
  anchorOf: () => Element | null | undefined
  side: Side
  align: Align
  /** Closes it. `back` hands focus to what it hangs from. */
  onClose: (back: boolean) => void
  /** A dialog of FreeUI's that was opened in it. */
  guest: React.RefObject<Element | null>
  children: React.ReactNode
}

function Panel({
  id,
  label,
  anchor,
  anchorOf,
  side,
  align,
  onClose,
  guest,
  className,
  children,
  onPointerDown,
  onClick,
  onKeyDown,
  onSubmit,
  ...props
}: PanelBodyProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const isPresent = useIsPresent()
  const latest = React.useRef({ anchorOf, onClose })
  React.useLayoutEffect(() => {
    latest.current = { anchorOf, onClose }
  })

  React.useLayoutEffect(() => {
    const panel = ref.current
    const from = latest.current.anchorOf()
    if (!panel || !from) return
    // In the top layer, so nothing clips it. A popover has no size until it is shown.
    if (typeof panel.showPopover === "function" && !panel.matches(":popover-open")) panel.showPopover()
    delete panel.dataset.side
    // Each frame, as anything on the page can move what it hangs from.
    let frame = 0
    let known = ""
    function follow() {
      if (!panel || !from) return
      const { left, top, width, height } = from.getBoundingClientRect()
      const now = [left, top, width, height, panel.offsetWidth, panel.scrollHeight, innerWidth, innerHeight].join()
      if (now !== known) place(panel, from, side, align)
      known = now
      frame = requestAnimationFrame(follow)
    }
    follow()
    // Out of sight when what it hangs from is, as where a box scrolled that away.
    const sight = new IntersectionObserver(([entry]) => {
      panel.style.visibility = entry?.isIntersecting === false ? "hidden" : ""
    })
    sight.observe(from)
    return () => {
      cancelAnimationFrame(frame)
      sight.disconnect()
    }
  }, [anchor, side, align])

  React.useLayoutEffect(() => {
    const panel = ref.current
    if (!panel) return
    // To the first thing in it, but not on a touch screen, where that would bring up the keyboard.
    const first = matchMedia("(hover: hover)").matches ? panel.querySelector<HTMLElement>(TABBABLE) : null
    ;(first ?? panel).focus({ preventScroll: true })

    const isInside = (target: EventTarget | null) => {
      const node = target as Node | null
      return panel.contains(node) || Boolean(latest.current.anchorOf()?.contains(node))
    }
    // A press or focus anywhere else closes it and leaves focus where it went. While a dialog that
    // was opened in it is there, it waits behind that, out of sight.
    const onOutside = (event: Event) => {
      if (!isInside(event.target) && !guest.current?.isConnected) latest.current.onClose(false)
    }
    // Escape closes the one that focus is in, or else the last, and nothing else. The window sees a
    // key first, while it is capturing, ahead of a dialog that the panel sits in.
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing || panel.closest("[inert]")) return
      const open = Array.from(document.querySelectorAll("[data-slot='animated-popover']:popover-open"))
      const focused = open.filter((each) => each.contains(document.activeElement))
      if ((focused.at(-1) ?? open.at(-1)) !== panel) return
      // What was opened in it closes first, such as a dialog or the list of a field.
      if (panel.querySelector("[popover]:popover-open, dialog:modal")) return
      event.preventDefault()
      event.stopPropagation()
      latest.current.onClose(true)
    }
    window.addEventListener("keydown", onEscape, true)
    document.addEventListener("pointerdown", onOutside, true)
    document.addEventListener("focusin", onOutside)
    return () => {
      window.removeEventListener("keydown", onEscape, true)
      document.removeEventListener("pointerdown", onOutside, true)
      document.removeEventListener("focusin", onOutside)
    }
  }, [guest])

  // Closed by the app, as after a form in it was sent, it hands focus back as well.
  React.useLayoutEffect(() => {
    const from = latest.current.anchorOf()
    if (!isPresent && ref.current?.contains(document.activeElement) && from instanceof HTMLElement) {
      from.focus({ preventScroll: true })
    }
  }, [isPresent])

  return (
    <motion.div
      ref={ref}
      id={id}
      role="dialog"
      aria-label={label}
      popover="manual"
      tabIndex={-1}
      data-slot="animated-popover"
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 400, damping: 32 }}
      // Its own text styles, or it would inherit them from wherever the trigger sits.
      className={cn(
        "fixed inset-auto z-50 m-0 in-[[inert]]:opacity-0! w-72 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-2xl border bg-popover p-4 text-start text-sm font-normal tracking-normal whitespace-normal text-popover-foreground normal-case shadow-lg outline-none",
        className
      )}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        keepIn(event)
      }}
      onClick={(event) => {
        onClick?.(event)
        keepIn(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        keepIn(event)
      }}
      onSubmit={(event) => {
        onSubmit?.(event)
        keepIn(event)
      }}
    >
      {children}
    </motion.div>
  )
}

/**
 * A panel that grows out of the button that opens it, for a few controls or details that do not
 * need a whole dialog. It flips to stay on screen, sits in the top layer so nothing clips it, and
 * closes on Escape, on a press outside and when focus moves on. Escape hands focus back.
 */
export function AnimatedPopover({
  trigger,
  anchor,
  label,
  open,
  defaultOpen = false,
  onOpenChange,
  side = "bottom",
  align = "start",
  children,
  ...props
}: AnimatedPopoverProps) {
  const id = React.useId()
  const [internal, setInternal] = React.useState(defaultOpen)
  // Where the trigger is. The panel goes in there as well, rather than at the end of the page, so
  // that it stays inside any dialog that holds the trigger, and Tab goes on from one to the other.
  // It is a portal all the same, as React does not put up with a <div> in a <p>.
  const [home, setHome] = React.useState<HTMLElement | null>(null)
  const isOpen = trigger ? (open ?? internal) : Boolean(anchor) && open !== false

  function change(next: boolean) {
    setInternal(next)
    if (next !== isOpen) onOpenChange?.(next)
  }

  // Next.js keeps a page that is left, and it would still be open on the way back. Strict Mode comes
  // through here as well, and goes on at once.
  const isHere = React.useRef(false)
  React.useLayoutEffect(() => {
    const here = isHere
    here.current = true
    return () => {
      here.current = false
      queueMicrotask(() => {
        if (!here.current) setInternal(false)
      })
    }
  }, [])

  const anchorOf = () => anchor ?? (trigger ? document.getElementById(`${id}-trigger`)?.firstElementChild : undefined)

  function close(back: boolean) {
    change(false)
    if (!back) return
    const from = anchorOf()
    if (from instanceof HTMLElement) from.focus({ preventScroll: true })
  }

  const guest = React.useRef<Element | null>(null)
  // From a Server Component it may come as a promise of an element, which this opens.
  const [button] = React.Children.toArray(trigger) as React.ReactElement<TriggerProps>[]
  const own = button?.props
  return (
    <span
      ref={setHome}
      id={`${id}-trigger`}
      className="contents"
      // A dialog that is opened in the panel is elsewhere in the page, but React tells of focus in it.
      onFocusCapture={({ target, currentTarget }) => {
        if (!currentTarget.contains(target)) guest.current = target.closest("[data-freeui-modal]") ?? guest.current
      }}
    >
      {button
        ? React.cloneElement(button, {
            "aria-haspopup": "dialog",
            "aria-expanded": isOpen,
            "aria-controls": isOpen ? id : undefined,
            onClick: (event) => {
              own?.onClick?.(event)
              if (!event.defaultPrevented) change(!isOpen)
            },
          })
        : null}
      {home
        ? createPortal(
            <AnimatePresence>
              {isOpen ? (
                <Panel
                  key="panel"
                  id={id}
                  label={label}
                  anchor={anchor}
                  anchorOf={anchorOf}
                  side={side}
                  align={align}
                  onClose={close}
                  guest={guest}
                  {...props}
                >
                  {typeof children === "function" ? children(() => close(true)) : children}
                </Panel>
              ) : null}
            </AnimatePresence>,
            home
          )
        : null}
    </span>
  )
}
