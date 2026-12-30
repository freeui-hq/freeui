"use client"

import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type UseScrollOptions,
} from "motion/react"

import { cn } from "@/lib/utils"

type ScrollWordsTag = "p" | "h2" | "h3" | "blockquote" | "div"

export interface ScrollWordsProps extends Omit<React.ComponentProps<"p">, "children"> {
  /** The text. Plain text only, so each word can light up on its own. */
  children: string
  /** Element to render. */
  as?: ScrollWordsTag
  /**
   * When the first word starts and the last word finishes, as Motion scroll offsets. The default
   * starts as the text's top passes 85% of the way down the scrollport and finishes as its bottom
   * reaches the middle.
   */
  offset?: UseScrollOptions["offset"]
  /** A scrolling element to follow instead of the page. It needs a position, such as relative. */
  container?: React.RefObject<HTMLElement | null>
}

/**
 * A passage whose words turn from the muted colour to the full foreground colour one after another
 * as it scrolls through the scrollport. Screen readers get the text once, as plain text.
 */
export function ScrollWords({
  children,
  as = "p",
  offset = ["start 0.85", "end 0.5"],
  container,
  className,
  ref,
  ...props
}: ScrollWordsProps) {
  const box = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(ref, () => box.current as HTMLParagraphElement)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: box, container, offset })

  // Under reduced motion the words do not follow the scroll: the whole passage fades to full colour
  // once it starts to enter, and stays there.
  const whole = useMotionValue(0)
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (reduce && progress > 0 && whole.get() === 0) animate(whole, 1, { duration: 0.3 })
  })
  const lit = reduce ? whole : scrollYProgress

  // Words and the whitespace between them, keeping the whitespace so lines wrap as usual.
  const tokens = React.useMemo(() => children.split(/(\s+)/).filter(Boolean), [children])
  const count = tokens.filter((token) => token.trim()).length
  let word = 0
  const Tag = as as "p"

  return (
    <Tag
      ref={box as React.Ref<HTMLParagraphElement>}
      data-slot="scroll-words"
      className={cn("text-foreground", className)}
      {...props}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {tokens.map((token, index) =>
          token.trim() ? (
            <Word key={index} progress={lit} start={word / count} end={++word / count}>
              {token}
            </Word>
          ) : (
            token
          )
        )}
      </span>
    </Tag>
  )
}

function Word({
  progress,
  start,
  end,
  children,
}: {
  progress: MotionValue<number>
  start: number
  end: number
  children: string
}) {
  const share = useTransform(progress, [start, end], [0, 100], { clamp: true })
  const color = useTransform(
    share,
    (value) => `color-mix(in oklab, currentColor ${value}%, var(--muted-foreground))`
  )
  return <motion.span style={{ color }}>{children}</motion.span>
}
