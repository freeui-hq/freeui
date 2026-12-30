"use client"

import * as React from "react"
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface HorizontalScrollProps extends React.ComponentProps<"section"> {
  /**
   * Below this width of the scrollport, in px, the row is not pinned and scrolls sideways on its
   * own, which suits touch. 0 pins it at every width.
   */
  minWidth?: number
  /** Classes for the row that holds the items, such as its gap and padding. */
  trackClassName?: string
  /** A scrolling element to follow instead of the page. It needs a position, such as relative. */
  container?: React.RefObject<HTMLElement | null>
}

/** What the pinned layout needs: the scrollport's size and how far the row has to travel. */
interface Measure {
  width: number
  height: number
  travel: number
}

/**
 * A section that pins while the vertical scroll moves its row of items sideways. The section is as
 * tall as the row is wide, so the scroll ends as the last item comes into view. Under reduced
 * motion, and on narrow screens, it is a plain row that scrolls sideways.
 */
export function HorizontalScroll({
  minWidth = 640,
  trackClassName,
  container,
  className,
  style,
  children,
  ref,
  onFocus,
  ...props
}: HorizontalScrollProps) {
  const section = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(ref, () => section.current!, [])
  const track = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  // Measured after mount and whenever the scrollport or the row changes size. Until then the
  // section renders pinned at its start, which looks the same as the row before anyone scrolls.
  const [measure, setMeasure] = React.useState<Measure | null>(null)
  const travel = useMotionValue(0)
  React.useEffect(() => {
    const row = track.current
    if (!row) return
    const update = () => {
      const view = container?.current
      const width = view ? view.clientWidth : document.documentElement.clientWidth
      const height = view ? view.clientHeight : window.innerHeight
      // The row's full width runs to the end of its last item plus its end padding.
      const last = row.lastElementChild as HTMLElement | null
      const end = last
        ? last.offsetLeft + last.offsetWidth + parseFloat(getComputedStyle(row).paddingRight)
        : 0
      const distance = Math.max(0, Math.round(end - row.clientWidth))
      travel.set(distance)
      setMeasure((last) =>
        last && last.width === width && last.height === height && last.travel === distance
          ? last
          : { width, height, travel: distance }
      )
    }
    update()
    const resizes = new ResizeObserver(update)
    resizes.observe(row)
    for (const item of row.children) resizes.observe(item)
    if (container?.current) resizes.observe(container.current)
    window.addEventListener("resize", update)
    return () => {
      resizes.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [container, travel])

  // The server cannot know the width or the reduced-motion preference, so the HTML is the plain row,
  // which works on any screen and without JavaScript, and pinning starts once the measurement arrives.
  const pinned = !!measure && !reduce && measure.width >= minWidth && measure.travel > 0

  const { scrollYProgress } = useScroll({
    target: section,
    container,
    offset: ["start start", "end end"],
  })
  const x = useTransform(() => -scrollYProgress.get() * travel.get())

  // A focused item off to the side would be out of view, so the scroll moves to bring it in.
  const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
    onFocus?.(event)
    const row = track.current
    const box = section.current
    if (!pinned || !measure || !row || !box || event.target === box) return
    const item = [...row.children].find((child) => child.contains(event.target)) as
      HTMLElement | undefined
    if (!item) return
    const shift = Math.min(
      measure.travel,
      Math.max(0, item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2)
    )
    const view = container?.current
    const start = view
      ? box.getBoundingClientRect().top - view.getBoundingClientRect().top + view.scrollTop
      : box.getBoundingClientRect().top + window.scrollY
    ;(view ?? window).scrollTo({ top: start + shift, behavior: "instant" })
  }

  return (
    <section
      ref={section}
      data-slot="horizontal-scroll"
      data-pinned={pinned || undefined}
      className={cn("relative", className)}
      // While pinned, the height is what makes the scroll, so it wins over one that is passed in.
      style={pinned ? { ...style, height: measure.height + measure.travel } : style}
      onFocus={handleFocus}
      {...props}
    >
      <div
        className={cn(pinned && "sticky top-0 flex flex-col justify-center overflow-x-clip")}
        style={pinned ? { height: measure.height } : undefined}
      >
        <motion.div
          ref={track}
          // Without pinning the row scrolls itself, so it takes focus and the arrow keys.
          tabIndex={pinned ? undefined : 0}
          className={cn(
            "relative flex gap-4 px-6 outline-none *:shrink-0",
            !pinned &&
              "focus-visible:ring-ring/50 snap-x snap-mandatory scroll-px-6 overflow-x-auto overscroll-x-contain py-2 *:snap-start focus-visible:ring-[3px]",
            trackClassName
          )}
          style={{ x: pinned ? x : 0 }}
        >
          {children}
        </motion.div>
      </div>
    </section>
  )
}
