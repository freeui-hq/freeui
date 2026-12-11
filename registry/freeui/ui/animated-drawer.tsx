"use client"

import * as React from "react"
import { animate, useMotionValue, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import {
  Modal,
  ModalDialog,
  SPRING,
  type ModalDialogProps,
  type ModalProps,
} from "@/registry/freeui/ui/morph-dialog"

export interface AnimatedDrawerProps extends ModalProps {
  /** The side of a wide screen that it slides in from. */
  side?: "right" | "left"
  /** Its width on a wide screen: 20, 26 or 36rem. */
  size?: "sm" | "md" | "lg"
}

/** Where it is a sheet at the bottom rather than a panel at the side: below Tailwind's sm, as in its classes. */
const NARROW = "(width < 40rem)"
/** A flick this fast, in px a second, throws the sheet away however far it got. */
const FLICK = 500
/** The furthest the sheet comes up past its place, in px. */
const GIVE = 40

const WIDTH = { sm: "sm:w-80", md: "sm:w-[26rem]", lg: "sm:w-[36rem]" }
// Left and right whichever way text runs, written so that shadcn's CLI does not turn them round.
const SIDE = {
  right: "sm:[margin-left:auto] sm:[border-left-width:1px] sm:after:[left:calc(100%_-_1px)]",
  left: "sm:[margin-right:auto] sm:[border-right-width:1px] sm:after:[right:calc(100%_-_1px)]",
}

/**
 * Whether something under the finger needs it: something to drag, which has touch-action none, or
 * something that has been scrolled, so that going down scrolls it back up.
 */
function isNeeded(target: Element, panel: HTMLElement) {
  for (let element: Element | null = target; element && element !== panel; element = element.parentElement) {
    if (element.scrollTop > 0 || getComputedStyle(element).touchAction === "none") return true
  }
  return false
}

interface Pull {
  onStart: () => void
  /** How far the finger is below where it took hold, in px. */
  onMove: (down: number) => void
  /** How fast it was going down as it let go, in px a second. */
  onEnd: (speed: number) => void
}

/**
 * Lets a finger pull the sheet, or the mouse at its top. A finger that starts on the content pulls
 * only when it goes down and there is nothing to scroll back up to. That is settled once, as it
 * sets off, so that scrolling and pulling never mix. Returns a way to stop listening.
 */
function listenForPulls(panel: HTMLElement, { onStart, onMove, onEnd }: Pull) {
  const narrow = window.matchMedia(NARROW)
  const dialog = panel.closest("[role='dialog']")
  const listening = new AbortController()
  const { signal } = listening
  /** The finger that went down. It has to move a little to show whether it pulls. */
  let finger: { id: number; x: number; y: number; pulls?: boolean } | null = null
  /** Where a pull began. */
  let from: number | null = null
  /** Where it has been in the last moments, which say how fast it goes. */
  let trail: { y: number; time: number }[] = []

  /** Not on something in front of the sheet, such as the list of a field in it. */
  const isOnSheet = (target: Element) => target.closest("[role='dialog'], dialog, [popover]") === dialog
  const isTop = (target: Element) => target.closest("[data-slot='modal-header']") !== null
  const recent = (time: number) => trail.filter((point) => time - point.time < 150)
  const find = (touches: TouchList) => Array.from(touches).find((touch) => touch.identifier === finger?.id)

  function start(y: number) {
    from = y
    onStart()
  }

  function move(y: number, time: number) {
    if (from === null) return
    trail = [...recent(time), { y, time }]
    onMove(y - from)
  }

  function end(time: number) {
    if (from === null) return
    from = null
    const points = recent(time)
    const first = points[0]
    const last = points[points.length - 1]
    const distance = first && last ? last.y - first.y : 0
    // A finger that hardly moved only meant to press.
    onEnd(first && Math.abs(distance) >= 10 ? (distance / (time - first.time)) * 1000 : 0)
  }

  panel.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.changedTouches[0]
      // A second finger changes nothing.
      if (!touch || event.touches.length > 1 || !narrow.matches) return
      finger = isOnSheet(event.target as Element) ? { id: touch.identifier, x: touch.clientX, y: touch.clientY } : null
      trail = [{ y: touch.clientY, time: event.timeStamp }]
    },
    { signal, passive: true }
  )
  panel.addEventListener(
    "touchmove",
    (event) => {
      const touch = find(event.changedTouches)
      if (!finger || !touch) return
      if (finger.pulls === undefined) {
        const target = event.target as Element
        const across = Math.abs(touch.clientX - finger.x)
        const down = touch.clientY - finger.y
        if (across < 3 && Math.abs(down) < 3) return
        // Something in it may have taken the finger already, as a calendar does when an event is dragged.
        finger.pulls = !event.defaultPrevented && (isTop(target) || (down > across && !isNeeded(target, panel)))
        if (finger.pulls) start(touch.clientY)
      }
      if (!finger.pulls) return
      // Or the browser would scroll.
      if (event.cancelable) event.preventDefault()
      move(touch.clientY, event.timeStamp)
    },
    { signal, passive: false }
  )
  for (const type of ["touchend", "touchcancel"] as const) {
    panel.addEventListener(
      type,
      (event) => {
        if (!finger || find(event.touches)) return
        finger = null
        end(event.timeStamp)
      },
      { signal }
    )
  }

  panel.addEventListener(
    "pointerdown",
    (event) => {
      const target = event.target as Element
      if (event.pointerType !== "mouse" || event.button !== 0 || !narrow.matches) return
      if (!isOnSheet(target) || !isTop(target) || target.closest("button")) return
      panel.setPointerCapture(event.pointerId)
      trail = [{ y: event.clientY, time: event.timeStamp }]
      start(event.clientY)
    },
    { signal }
  )
  panel.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "mouse") move(event.clientY, event.timeStamp)
    },
    { signal }
  )
  panel.addEventListener("lostpointercapture", (event) => end(event.timeStamp), { signal })

  return () => listening.abort()
}

interface DrawerPanelProps
  extends Omit<ModalDialogProps, "shown" | "panel">,
    Pick<AnimatedDrawerProps, "side" | "size"> {}

function DrawerPanel({ side = "right", size = "md", className, modal, ...props }: DrawerPanelProps) {
  const { open, close } = modal
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  /** 0 out of sight, 1 in its place, more when it is pulled up past that. */
  const shown = useMotionValue(0)
  /** With reduced motion, where a finger has put it, on the same scale. */
  const place = React.useRef(1)
  const latestClose = React.useRef(close)
  React.useLayoutEffect(() => {
    latestClose.current = close
  })

  React.useLayoutEffect(() => {
    const panel = ref.current
    if (!panel) return
    const narrow = window.matchMedia(NARROW)
    const update = (value: number) => {
      const away = 100 * (1 - (reduce ? place.current : value))
      panel.style.translate = narrow.matches ? `0 ${away}%` : `${side === "left" ? -away : away}% 0`
      if (reduce) panel.style.opacity = `${value / place.current}`
    }
    update(shown.get())
    const unsubscribe = shown.on("change", update)
    return unsubscribe
  }, [reduce, shown, side])

  React.useEffect(() => {
    const panel = ref.current
    if (!panel || !open) return
    let from = 0
    let height = 1
    let timer = 0

    const back = () => {
      place.current = 1
      if (reduce) shown.jump(1)
      else animate(shown, 1, SPRING)
    }

    const stop = listenForPulls(panel, {
      // It can be caught on its way in.
      onStart: () => {
        shown.stop()
        height = panel.offsetHeight
        from = (1 - (reduce ? place.current : shown.get())) * height
      },
      onMove: (down) => {
        const at = from + down
        // Up past its place it gives less and less.
        const next = Math.max(0.01, 1 - (at > 0 ? at : at / (1 - at / GIVE)) / height)
        if (reduce) place.current = next
        shown.set(next)
      },
      onEnd: (speed) => {
        const isThrown = speed > FLICK || (speed > -FLICK && shown.get() < 2 / 3)
        if (!isThrown) return back()
        latestClose.current()
        // It may have been kept from closing.
        timer = window.setTimeout(back, 100)
      },
    })
    return () => {
      stop()
      window.clearTimeout(timer)
    }
  }, [open, reduce, shown])

  return (
    <ModalDialog
      data-slot="animated-drawer"
      {...props}
      modal={modal}
      shown={shown}
      panel={(content) => (
        <div
          ref={ref}
          data-slot="animated-drawer-panel"
          className={cn(
            "relative flex min-h-0 flex-col bg-popover pb-[env(safe-area-inset-bottom)] shadow-lg will-change-transform",
            // A sheet. Its top is for pulling, not for scrolling or selecting.
            "max-sm:mt-auto max-sm:max-h-[85%] max-sm:w-full max-sm:rounded-t-2xl max-sm:border-t",
            "max-sm:**:data-[slot=modal-header]:cursor-grab max-sm:**:data-[slot=modal-header]:touch-none max-sm:**:data-[slot=modal-header]:pt-6 max-sm:**:data-[slot=modal-header]:select-none",
            // There is more of it past the edge of the screen, for when it springs. It overlaps, or a seam would show.
            "after:absolute after:bg-inherit max-sm:after:inset-x-0 max-sm:after:top-[calc(100%-1px)] max-sm:after:h-24 sm:after:inset-y-0 sm:after:w-24",
            "sm:max-w-[calc(100%-3rem)]",
            WIDTH[size],
            SIDE[side],
            className
          )}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-2 mx-auto h-1 w-9 rounded-full bg-muted-foreground/30 sm:hidden"
          />
          {content}
        </div>
      )}
    />
  )
}

/**
 * A panel that slides in from the side of a wide screen, and up from the bottom of a narrow one,
 * where a finger can throw it away.
 */
export function AnimatedDrawer({ trigger, open, defaultOpen, onOpenChange, locked, ...props }: AnimatedDrawerProps) {
  return (
    <Modal {...{ trigger, open, defaultOpen, onOpenChange, locked }}>
      {(modal) => <DrawerPanel {...props} modal={modal} />}
    </Modal>
  )
}
