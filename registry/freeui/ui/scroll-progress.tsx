"use client"

import * as React from "react"
import {
  motion,
  scroll,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "motion/react"

import { cn } from "@/lib/utils"

// Motion owns these event names on motion elements, so the native versions are left out.
type DivProps = Omit<
  React.ComponentProps<"div">,
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
>

export interface ScrollProgressProps extends DivProps {
  /**
   * A scrolling element to track instead of the page. Render the bar inside it, first for the top
   * edge or last for the bottom edge.
   */
  container?: React.RefObject<HTMLElement | null>
  /**
   * The id of an element to measure instead of the whole page, such as an article: the bar starts
   * filling when its top reaches the top of the window and is full when its bottom reaches the bottom.
   * One no taller than the window fills as it comes into full view instead. The element may appear
   * later or be replaced; until one has the id, the bar stays empty.
   */
  target?: string
  /** The edge the bar runs along. */
  position?: "top" | "bottom"
}

const SPRING = { stiffness: 400, damping: 40 }
// Empty when the target's top reaches the top of the window, full when its bottom meets the bottom.
const THROUGH_TARGET: ["start start", "end end"] = ["start start", "end end"]
// A target no taller than the window never scrolls through it, so it fills as it comes into full
// view instead: empty when its top enters at the bottom, full when its bottom does.
const INTO_VIEW: ["start end", "end end"] = ["start end", "end end"]

/**
 * The element with this id, looked up again whenever the document changes, so one that streams in,
 * renders later or replaces another is found. null while there is none.
 */
function useElementById(id: string | undefined) {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (!id) return () => {}
      const observer = new MutationObserver(onChange)
      observer.observe(document, { childList: true, subtree: true, attributeFilter: ["id"] })
      return () => observer.disconnect()
    },
    [id]
  )
  return React.useSyncExternalStore(
    subscribe,
    () => (id ? document.getElementById(id) : null),
    () => null
  )
}

/**
 * A thin bar that fills as the reader scrolls the page or a container. It is fixed to the viewport
 * for the page and sticky inside a container. Assistive technology reads it as a progressbar.
 */
export function ScrollProgress({
  container,
  target,
  position = "top",
  className,
  style,
  ...props
}: ScrollProgressProps) {
  const reduce = useReducedMotion()
  // An id keeps the prop usable from a server component. Until an element has it, nothing is
  // measured and the bar stays empty, so once the element appears the bar fills from empty to
  // where the reader is, never from the page's own progress.
  const element = useElementById(target)
  const progress = useMotionValue(0)
  React.useEffect(() => {
    if (target && !element) {
      progress.set(0)
      return
    }
    const view = container?.current ?? undefined
    const track = (offset?: typeof THROUGH_TARGET | typeof INTO_VIEW) =>
      scroll((value: number) => progress.set(value), {
        container: view,
        target: element ?? undefined,
        offset,
      })
    if (!element) return track()
    // Whether the target fits in the window is checked again whenever either changes size.
    let fitted: boolean | undefined
    let stop = () => {}
    const fit = () => {
      const fits = element.clientHeight <= (view ?? document.documentElement).clientHeight
      if (fits === fitted) return
      fitted = fits
      stop()
      stop = track(fits ? INTO_VIEW : THROUGH_TARGET)
    }
    fit()
    const resizes = new ResizeObserver(fit)
    resizes.observe(element)
    if (view) resizes.observe(view)
    window.addEventListener("resize", fit)
    return () => {
      resizes.disconnect()
      window.removeEventListener("resize", fit)
      stop()
    }
  }, [container, target, element, progress])
  const smooth = useSpring(progress, SPRING)
  const [percent, setPercent] = React.useState(0)
  useMotionValueEvent(progress, "change", (value) => setPercent(Math.round(value * 100)))

  return (
    <motion.div
      data-slot="scroll-progress"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn(
        "bg-primary pointer-events-none z-50 h-1 origin-left rtl:origin-right",
        container ? "sticky" : "fixed inset-x-0",
        position === "top" ? "top-0" : "bottom-0",
        className
      )}
      style={{ ...style, scaleX: reduce ? progress : smooth }}
      {...props}
    />
  )
}
