"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger"

export interface StatusBadgeProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** What it is, in a word or two. When it changes, the badge glides from one to the other. */
  children: string
  /** How it is going. Each tone has a mark of its own shape, so that it never rests on colour alone. */
  tone?: StatusTone
  /** The mark before the word. */
  mark?: boolean
  /** It is happening now: the mark breathes. */
  live?: boolean
  size?: "sm" | "md"
}

// shadcn's tokens have no good and no caution, so they are the theme's red, turned. A theme with a
// green or an amber of its own names them --positive and --warning.
const COLORS: Record<StatusTone, string> = {
  neutral: "var(--muted-foreground)",
  info: "var(--primary)",
  success: "var(--positive, oklch(from var(--destructive) l calc(c * 0.7) 155))",
  warning: "var(--warning, oklch(from var(--destructive) calc(l + 0.1) calc(c * 0.8) 75))",
  danger: "var(--destructive)",
}

/** The marks, in a box 12 wide and 12 tall: an empty ring, a dot, a tick, a triangle and a cross. */
const MARKS: Record<StatusTone, React.ReactNode> = {
  neutral: <circle cx="6" cy="6" r="3.25" strokeWidth={1.5} />,
  info: <circle cx="6" cy="6" r="4" fill="currentColor" stroke="none" />,
  success: <path d="m2.5 6.5 2.5 2.5 4.5-5.5" strokeWidth={1.75} />,
  warning: <path d="M6 2 10.75 10H1.25Z" fill="currentColor" strokeWidth={1.25} />,
  danger: <path d="m3 3 6 6M9 3 3 9" strokeWidth={1.75} />,
}

/**
 * How something is going, in a word with a mark: a draft, a payment, a build. Each tone has a mark
 * of its own shape, and when the status changes the badge glides from one word to the next.
 */
export function StatusBadge({
  children,
  tone = "neutral",
  mark = true,
  live = false,
  size = "md",
  className,
  style,
  ...props
}: StatusBadgeProps) {
  const reduce = useReducedMotion()
  const word = React.useRef<HTMLSpanElement>(null)
  const [width, setWidth] = React.useState<number | "auto">("auto")

  // The width of the word it has now, so that the badge can grow or shrink to it.
  React.useLayoutEffect(() => {
    const element = word.current
    if (!element) return
    const observer = new ResizeObserver(() => setWidth(Math.ceil(element.getBoundingClientRect().width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [children])

  const swap = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 400, damping: 32 }

  return (
    <span
      data-slot="status-badge"
      data-tone={tone}
      // One block in an Auto Skeleton.
      data-bone=""
      className={cn(
        "inline-flex w-fit shrink-0 items-center rounded-full font-medium whitespace-nowrap transition-colors duration-300 motion-reduce:transition-none",
        "bg-[color-mix(in_oklab,var(--tone)_11%,transparent)] text-[color-mix(in_oklab,var(--tone)_62%,var(--foreground))]",
        size === "sm" ? "h-5 gap-1 px-1.5 text-[0.6875rem]" : "h-6 gap-1.5 px-2 text-xs",
        !mark && (size === "sm" ? "px-2" : "px-2.5"),
        className
      )}
      style={{ "--tone": COLORS[tone], ...style } as React.CSSProperties}
      {...props}
    >
      {mark ? (
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className={cn("shrink-0 text-(--tone)", size === "sm" ? "size-2.5" : "size-3", live && "animate-pulse motion-reduce:animate-none")}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.g
              key={tone}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0, transition: { duration: reduce ? 0 : 0.1 } }}
              transition={swap}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              {MARKS[tone]}
            </motion.g>
          </AnimatePresence>
        </svg>
      ) : null}
      {/* While it changes there are two words, so screen readers have one of their own. */}
      <span className="sr-only">{children}</span>
      <motion.span
        aria-hidden
        className="relative block overflow-clip [overflow-clip-margin:4px]"
        initial={false}
        animate={{ width }}
        transition={swap}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={children}
            ref={word}
            className="inline-block"
            initial={{ opacity: 0, y: "60%" }}
            animate={{ opacity: 1, y: "0%" }}
            exit={{ opacity: 0, y: "-60%" }}
            transition={reduce ? { duration: 0.15, y: { duration: 0 } } : swap}
          >
            {children}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  )
}
