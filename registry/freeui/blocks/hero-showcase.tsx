"use client"

import * as React from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"

import { cn } from "@/lib/utils"
import { ShineButton } from "@/registry/freeui/ui/shine-button"

type Action = { label: string; href: string }

export interface HeroShowcaseProps {
  title?: string
  description?: string
  primaryAction?: Action
  secondaryAction?: Action | null
  /** Text in the window's title bar. */
  windowTitle?: string
  /** What the window shows: a screenshot, a video or live UI. Defaults to a sample timeline. */
  children?: React.ReactNode
  /** Where the words sit: centred over the window, or along its left edge. */
  align?: "center" | "start"
  /** A wash of the primary colour behind the top. Off unless this hero is the page's one decoration. */
  glow?: boolean
  /** Makes the primary action a Shine Button, with a band of light across it on hover. Off unless it is the site's one shine. */
  shine?: boolean
}

const EASE = [0.22, 1, 0.36, 1] as const

/** The nearest ancestor that scrolls, so the effect also works inside a scrolling panel. */
function getScrollParent(node: HTMLElement | null): HTMLElement | null {
  let element = node?.parentElement ?? null
  while (element && element !== document.body) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(element).overflowY)) return element
    element = element.parentElement
  }
  return null
}

/**
 * A hero above a product window that starts tilted back and settles flat as the page scrolls.
 * Put your own screenshot or UI inside; a sample launch timeline fills it by default.
 */
export function HeroShowcase({
  title = "Every launch on one timeline",
  description = "Kite lines up design, copy, engineering and the announcement, so everyone can see what ships when, and what is in the way.",
  primaryAction = { label: "Start for free", href: "#" },
  secondaryAction = { label: "See how it works", href: "#" },
  windowTitle = "Spring release",
  children,
  align = "center",
  glow = false,
  shine = false,
}: HeroShowcaseProps) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const windowRef = React.useRef<HTMLDivElement>(null)
  const containerRef = React.useRef<HTMLElement | null>(null)
  const reduce = useReducedMotion()

  // Must run before useScroll's own layout effect reads the container. With no scrolling ancestor it
  // is the page's own scroller, which Motion follows through the window; left empty, Motion waits for
  // the ref forever and the window never settles flat.
  React.useLayoutEffect(() => {
    containerRef.current = getScrollParent(sectionRef.current) ?? (document.scrollingElement as HTMLElement | null)
  }, [])

  const { scrollYProgress } = useScroll({
    target: windowRef,
    container: containerRef as React.RefObject<HTMLElement>,
    offset: ["start end", "center center"],
  })
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1])

  return (
    <section ref={sectionRef} className="relative isolate overflow-x-clip">
      {glow ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]"
        />
      ) : null}
      <div
        className={cn(
          "mx-auto flex flex-col pt-24 sm:pt-32",
          // Along the left edge, the words and the window under them take the width other sections
          // take, so the hero lines up with the rest of the page.
          align === "start" ? "max-w-6xl items-start px-6" : "max-w-3xl items-center px-6 text-center"
        )}
      >
        <h1 className="max-w-3xl text-4xl font-medium tracking-[-0.035em] text-balance sm:text-6xl">{title}</h1>
        <p className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground">{description}</p>
        <div className={cn("mt-10 flex flex-wrap items-center gap-3", align === "center" && "justify-center")}>
          {shine ? (
            <ShineButton asChild className="h-11 px-6">
              <a href={primaryAction.href}>{primaryAction.label}</a>
            </ShineButton>
          ) : (
            <a
              href={primaryAction.href}
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-6 text-sm font-medium whitespace-nowrap text-primary-foreground  transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {primaryAction.label}
            </a>
          )}
          {secondaryAction ? (
            <a
              href={secondaryAction.href}
              className="inline-flex h-11 items-center rounded-full border bg-background px-6 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {secondaryAction.label}
            </a>
          ) : null}
        </div>
      </div>

      <div
        className={cn("mx-auto pt-16 pb-24 sm:pt-20", align === "start" ? "max-w-6xl px-6" : "max-w-5xl px-4 sm:px-6")}
        style={{ perspective: 1600 }}
      >
        <motion.div
          ref={windowRef}
          initial={{ opacity: 0, y: reduce ? 0 : 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
          style={reduce ? undefined : { rotateX, scale, transformOrigin: "50% 100%" }}
          className="overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-black/10"
        >
          <div className="flex h-10 items-center gap-2 border-b bg-muted/50 px-4">
            <span aria-hidden className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
            </span>
            <span className="mx-auto text-xs font-medium text-muted-foreground">{windowTitle}</span>
            <span aria-hidden className="w-[2.625rem]" />
          </div>
          {children ?? <LaunchTimeline />}
        </motion.div>
      </div>
    </section>
  )
}

/* ─── Sample window content: a launch timeline ───────────────────────────── */

const DAYS = ["3", "4", "5", "6", "7", "10", "11", "12", "13", "14"]
const TODAY = 6 // index into DAYS, 1-based column

type Bar = { name: string; owner: string; from: number; span: number; state: "done" | "active" | "next" }

const BARS: Bar[] = [
  { name: "Design review", owner: "AM", from: 1, span: 3, state: "done" },
  { name: "Launch copy", owner: "JT", from: 2, span: 4, state: "done" },
  { name: "Build and polish", owner: "RS", from: 4, span: 5, state: "active" },
  { name: "QA pass", owner: "KL", from: 7, span: 2, state: "next" },
  { name: "Launch", owner: "AM", from: 9, span: 2, state: "next" },
]

const SIDEBAR = ["Spring release", "Mobile 3.0", "Pricing update"]

function LaunchTimeline() {
  return (
    <div aria-hidden className="grid h-[21rem] text-left sm:h-[24rem] md:grid-cols-[12rem_1fr]">
      <div className="hidden flex-col gap-1 border-r bg-muted/30 p-3 text-sm md:flex">
        <div className="mb-3 flex items-center gap-2 px-2 pt-1 font-semibold">
          <svg viewBox="0 0 24 24" className="size-4 fill-primary">
            <path d="M12 2 21 11 12 22 3 11 12 2Z" />
          </svg>
          Kite
        </div>
        {["Inbox", "Launches", "Calendar", "Pages"].map((item) => (
          <span
            key={item}
            className={cn(
              "rounded-lg px-2 py-1.5 text-muted-foreground",
              item === "Launches" && "bg-background font-medium text-foreground shadow-xs"
            )}
          >
            {item}
          </span>
        ))}
        <span className="mt-4 px-2 text-xs text-muted-foreground">Launches</span>
        {SIDEBAR.map((item, index) => (
          <span key={item} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-muted-foreground">
            <span
              className="size-2 rounded-full"
              style={{ background: `oklch(from var(--primary) calc(l + ${index * 0.12}) c calc(h + ${index * 50}))` }}
            />
            {item}
          </span>
        ))}
      </div>

      <div className="flex min-w-0 flex-col p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="text-base font-semibold sm:text-lg">Spring release</span>
          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
            Ships in 12 days
          </span>
          <span className="ml-auto hidden h-8 items-center rounded-full border bg-background px-3 text-xs font-medium shadow-xs sm:inline-flex">
            Share
          </span>
        </div>
        <div className="mt-4 flex gap-4 border-b text-sm">
          <span className="border-b-2 border-primary pb-2 font-medium">Timeline</span>
          <span className="pb-2 text-muted-foreground">Checklist</span>
          <span className="pb-2 text-muted-foreground">Launch page</span>
        </div>

        <div className="relative mt-4 flex-1">
          <div className="grid grid-cols-10 text-center text-[0.6875rem] text-muted-foreground tabular-nums">
            {DAYS.map((day, index) => (
              <span key={day} className={cn(index + 1 === TODAY && "font-semibold text-primary")}>
                {day}
              </span>
            ))}
          </div>
          {/* Day columns and the line for today. */}
          <div className="pointer-events-none absolute inset-x-0 top-6 bottom-0 grid grid-cols-10">
            {DAYS.map((day, index) => (
              <span key={day} className={cn("border-l border-dashed", index === 0 && "border-l-0")} />
            ))}
          </div>
          <div
            className="pointer-events-none absolute top-6 bottom-0 w-0.5 -translate-x-1/2 rounded-full bg-primary"
            style={{ left: `${((TODAY - 0.5) / DAYS.length) * 100}%` }}
          >
            <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-primary" />
          </div>
          <div className="relative mt-3 grid grid-cols-10 gap-y-2.5">
            {BARS.map((bar, row) => (
              <div
                key={bar.name}
                className={cn(
                  "mx-0.5 flex h-8 min-w-0 items-center gap-2 rounded-lg px-1.5 text-[0.6875rem] font-medium sm:mx-1 sm:px-2 sm:text-xs",
                  bar.state === "done" && "bg-primary/12 text-foreground",
                  bar.state === "active" && "bg-primary text-primary-foreground shadow-sm",
                  bar.state === "next" && "border border-dashed bg-background text-muted-foreground"
                )}
                style={{ gridColumn: `${bar.from} / span ${bar.span}`, gridRow: row + 1 }}
              >
                <span
                  className={cn(
                    "hidden size-5 shrink-0 place-items-center rounded-full text-[0.5625rem] font-semibold sm:grid",
                    bar.state === "active" ? "bg-primary-foreground/20" : "bg-muted"
                  )}
                >
                  {bar.owner}
                </span>
                <span className="truncate">{bar.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
