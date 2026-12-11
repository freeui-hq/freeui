"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface AutoSkeletonProps extends React.ComponentProps<"div"> {
  /** Whether the skeleton shows. */
  loading: boolean
  /** What screen readers hear meanwhile. */
  label?: string
  /** The thing itself. While it loads, give it sample data about as long as the real thing. */
  children: React.ReactNode
}

/** A part of the skeleton, in px from the top left corner. */
type Bone = { x: number; y: number; width: number; height: number; radius: string }

type Box = { left: number; top: number; right: number; bottom: number }

/** What becomes one block, whole. data-bone makes one of anything else. */
const BLOCKS =
  "img, picture, svg, video, canvas, iframe, button, input, select, textarea, meter, progress, [role='img'], [data-bone]"

const overlap = (a: Box, b: Box): Box => ({
  left: Math.max(a.left, b.left),
  top: Math.max(a.top, b.top),
  right: Math.min(a.right, b.right),
  bottom: Math.min(a.bottom, b.bottom),
})

/** A block for each picture and control, and a bar for each line of text, as far as they can be seen. */
function bonesOf(content: HTMLElement, root: HTMLElement): Bone[] {
  const box = root.getBoundingClientRect()
  // Something around it may still be growing to its size.
  const scale = root.offsetWidth ? box.width / root.offsetWidth : 1
  const origin = { left: box.left + root.clientLeft * scale, top: box.top + root.clientTop * scale }
  const bones: Bone[] = []

  // The part of the page that each element shows what is in it in, which is all of it unless it or
  // something around it cuts off what is too long.
  const frames = new Map<Element | null, Box>()
  function frameOf(element: Element | null): Box {
    const known = frames.get(element)
    if (known) return known
    let frame: Box = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity }
    if (element && element !== content) {
      frame = frameOf(element.parentElement)
      if (getComputedStyle(element).overflow !== "visible") frame = overlap(frame, element.getBoundingClientRect())
    }
    frames.set(element, frame)
    return frame
  }

  for (const block of content.querySelectorAll(BLOCKS)) {
    const around = block.parentElement
    if (around?.closest(BLOCKS)) continue
    const { left, top, right, bottom } = overlap(frameOf(around), block.getBoundingClientRect())
    const [width, height] = [right - left, bottom - top]
    if (width < 2 || height < 2) continue
    bones.push({ x: left - origin.left, y: top - origin.top, width, height, radius: getComputedStyle(block).borderRadius })
  }

  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  let line: Bone | undefined
  while (walker.nextNode()) {
    const text = walker.currentNode
    const around = text.parentElement
    if (!text.nodeValue?.trim() || !around || around.closest(BLOCKS)) continue
    // Not what is hidden, such as in a section that is closed.
    if (around.checkVisibility?.({ visibilityProperty: true }) === false) continue
    const frame = frameOf(around)
    range.selectNodeContents(text)
    for (const rect of range.getClientRects()) {
      const { left, top, right, bottom } = overlap(frame, rect)
      // A line that is cut off has no middle to run a bar through.
      if (right - left < 2 || bottom - top < rect.height / 2) continue
      const x = left - origin.left
      // About as tall as the letters, which are in the middle of their line.
      const height = rect.height * 0.6
      const y = rect.top - origin.top + (rect.height - height) / 2
      // Words side by side on a line, such as a bold one among others, are one bar.
      const isSameLine = line && Math.abs(line.y - y) < 3 && x - (line.x + line.width) < 8 && x >= line.x
      if (line && isSameLine) line.width = right - origin.left - line.x
      else {
        line = { x, y, width: right - left, height, radius: `${Math.min(5, height / 2)}px` }
        bones.push(line)
      }
    }
  }
  return bones.map(({ x, y, width, height, radius }) => ({
    x: x / scale,
    y: y / scale,
    width: width / scale,
    height: height / scale,
    radius,
  }))
}

const STYLES = `
[data-auto-skeleton="loading"] * {
  color: transparent !important;
  -webkit-text-fill-color: transparent !important;
  text-shadow: none !important;
}
/* The colours of a gradient show through letters that are transparent. */
[data-auto-skeleton="loading"] .bg-clip-text {
  background-image: none !important;
}
[data-auto-skeleton="loading"] :is(${BLOCKS}) {
  visibility: hidden;
}
/* Until the browser has measured the lines, a stroke as thick as the letters runs through them. */
[data-auto-skeleton="loading"]:not([data-measured]) * {
  text-decoration: line-through 0.6em color-mix(in oklab, var(--muted-foreground) 15%, transparent) !important;
}
[data-auto-skeleton="loaded"] {
  animation: fui-auto-skeleton-in 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes fui-auto-skeleton-in {
  from {
    opacity: 0;
  }
}
@keyframes fui-auto-skeleton-sweep {
  from {
    mask-position: 150% 0;
  }
  to {
    mask-position: -50% 0;
  }
}
/* High contrast gives letters a colour whatever they say. */
@media (forced-colors: active) {
  [data-auto-skeleton="loading"] {
    visibility: hidden;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-auto-skeleton] + [data-bones] {
    animation: none !important;
  }
}
`

/**
 * A loading state drawn from the thing that is loading. Wrap a card, a list or a page in it, and
 * while `loading` is true each line of its text becomes a bar and each picture and button a block,
 * where they will be and as large, so there is no second layout to keep in step.
 */
export function AutoSkeleton({ loading, label = "Loading", className, children, ref, ...props }: AutoSkeletonProps) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!)
  const content = React.useRef<HTMLDivElement>(null)
  const [bones, setBones] = React.useState<Bone[] | null>(null)
  // What was never loading has nothing to fade in from.
  const [wasLoading, setWasLoading] = React.useState(loading)
  if (loading && !wasLoading) setWasLoading(true)

  React.useLayoutEffect(() => {
    const element = content.current
    const around = root.current
    if (!element || !around || !loading) return
    let isOver = false
    const measure = () => {
      if (!isOver) setBones(bonesOf(element, around))
    }
    // Called once at first, then whenever it is another size. A font that arrives changes its lines.
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    void document.fonts?.ready.then(measure)
    return () => {
      isOver = true
      observer.disconnect()
    }
  }, [loading, children])

  return (
    <div
      ref={root}
      data-slot="auto-skeleton"
      // As wide and as tall as it is made, what is in it fills it.
      className={cn("relative grid grid-cols-[minmax(0,1fr)]", className)}
      {...props}
    >
      <style href="fui-auto-skeleton" precedence="default">
        {STYLES}
      </style>
      <div
        ref={content}
        data-auto-skeleton={loading ? "loading" : wasLoading ? "loaded" : undefined}
        data-measured={bones ? "" : undefined}
        inert={loading}
        // It has faded in, and need not again when a page that was left is shown again.
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setWasLoading(false)
        }}
        // Nothing in it is in front of the bars.
        className={loading ? "isolate" : undefined}
      >
        {children}
      </div>
      {bones ? (
        <div
          aria-hidden
          data-bones=""
          onTransitionEnd={() => {
            if (!loading) setBones(null)
          }}
          // One sheen passes over all of it, rather than one over each bar.
          className={cn(
            "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 [mask-image:linear-gradient(100deg,black_35%,rgb(0_0_0/0.45)_50%,black_65%)] [mask-size:200%_100%]",
            loading ? "animate-[fui-auto-skeleton-sweep_1.8s_linear_infinite]" : "opacity-0"
          )}
        >
          {bones.map(({ x, y, width, height, radius }, index) => (
            <span
              key={index}
              className="absolute bg-muted-foreground/15 forced-colors:border"
              style={{ left: x, top: y, width, height, borderRadius: radius }}
            />
          ))}
        </div>
      ) : null}
      <p role="status" className="sr-only">
        {loading ? label : ""}
      </p>
    </div>
  )
}
