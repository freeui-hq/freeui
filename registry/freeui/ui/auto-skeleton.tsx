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

/** What becomes one block, whole. data-bone makes one of anything else. */
const BLOCKS =
  "img, picture, svg, video, canvas, iframe, button, input, select, textarea, meter, progress, [role='img'], [data-bone]"

/** A block for each picture and control, and a bar for each line of text. */
function bonesOf(content: HTMLElement): Bone[] {
  const origin = content.getBoundingClientRect()
  const bones: Bone[] = []

  for (const block of content.querySelectorAll(BLOCKS)) {
    const { left, top, width, height } = block.getBoundingClientRect()
    if (block.parentElement?.closest(BLOCKS) || width < 2 || height < 2) continue
    bones.push({ x: left - origin.left, y: top - origin.top, width, height, radius: getComputedStyle(block).borderRadius })
  }

  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  let line: Bone | undefined
  while (walker.nextNode()) {
    const text = walker.currentNode
    if (!text.nodeValue?.trim() || text.parentElement?.closest(BLOCKS)) continue
    range.selectNodeContents(text)
    for (const rect of range.getClientRects()) {
      if (rect.width < 2) continue
      const x = rect.left - origin.left
      // About as tall as the letters, which are in the middle of their line.
      const height = rect.height * 0.6
      const y = rect.top - origin.top + (rect.height - height) / 2
      // Words side by side on a line, such as a bold one among others, are one bar.
      const isSameLine = line && Math.abs(line.y - y) < 3 && x - (line.x + line.width) < 8 && x >= line.x
      if (line && isSameLine) line.width = x + rect.width - line.x
      else {
        line = { x, y, width: rect.width, height, radius: `${Math.min(5, height / 2)}px` }
        bones.push(line)
      }
    }
  }
  return bones
}

const STYLES = `
[data-auto-skeleton="loading"] * {
  color: transparent !important;
  -webkit-text-fill-color: transparent !important;
  text-shadow: none !important;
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
export function AutoSkeleton({ loading, label = "Loading", className, children, ...props }: AutoSkeletonProps) {
  const content = React.useRef<HTMLDivElement>(null)
  const [bones, setBones] = React.useState<Bone[] | null>(null)
  // What was never loading has nothing to fade in from.
  const [wasLoading, setWasLoading] = React.useState(loading)
  if (loading && !wasLoading) setWasLoading(true)

  React.useLayoutEffect(() => {
    const element = content.current
    if (!element || !loading) return
    let isOver = false
    const measure = () => {
      if (!isOver) setBones(bonesOf(element))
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
    <div data-slot="auto-skeleton" className={cn("relative", className)} {...props}>
      <style href="fui-auto-skeleton" precedence="default">
        {STYLES}
      </style>
      <div
        ref={content}
        data-auto-skeleton={loading ? "loading" : wasLoading ? "loaded" : undefined}
        data-measured={bones ? "" : undefined}
        inert={loading}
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
            "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 [mask-size:200%_100%] [mask:linear-gradient(100deg,black_35%,rgb(0_0_0/0.45)_50%,black_65%)]",
            loading ? "animate-[fui-auto-skeleton-sweep_1.8s_linear_infinite]" : "opacity-0"
          )}
        >
          {bones.map(({ x, y, width, height, radius }, index) => (
            <span
              key={index}
              className="absolute bg-muted-foreground/15"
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
