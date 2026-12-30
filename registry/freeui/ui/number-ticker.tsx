"use client"

import * as React from "react"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export interface NumberTickerProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The number to show. Change it and the digits roll to the new value. */
  value: number
  /** Optional starting value. The ticker shows it first and rolls to `value` once in view. */
  from?: number
  /** Seconds to wait (after coming into view) before rolling from `from` to `value`. */
  delay?: number
  /** Intl.NumberFormat options, e.g. { style: "currency", currency: "USD" }. */
  format?: Intl.NumberFormatOptions
  /** Locale for formatting. */
  locales?: Intl.LocalesArgument
}

const EASE = [0.22, 1, 0.36, 1] as const
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]

type Glyph = { key: string; char: string; digit: number | null }

const subscribeNothing = () => () => {}

/** The figure on the page and its text, read from the server's HTML while React hydrates it. */
function servedFigure(id: string) {
  if (typeof document === "undefined") return null
  const element = document.getElementById(id)
  return element && { figure: element.dataset.figure, shown: element.dataset.shown, text: element.textContent }
}

const isDigit = (char: string) => char >= "0" && char <= "9"

// Arabic and Hebrew read from right to left, and accents sit on the letter before them, so neither
// can be drawn one character at a time.
const INSEPARABLE = /(?=\p{L})[\u0590-\u08ff]|[\u061c\u200f]|\p{M}/u

/**
 * Key glyphs by place value, counted from the right, so the ones column stays the ones column
 * when the number gains or loses digits. Symbols are keyed by role: a prefix ("$", "−") and a
 * suffix ("%") keep their identity, and a separator belongs to the digit place it follows.
 */
function toGlyphs(text: string): Glyph[] {
  // Inseparable text is one glyph before the digits and one after them.
  const chars = INSEPARABLE.test(text) ? text.match(/^\D+|\D+$|[^]/gu)! : Array.from(text)
  const firstDigit = chars.findIndex(isDigit)
  let digitIndex = 0
  const glyphs: Glyph[] = []
  for (let i = chars.length - 1; i >= 0; i--) {
    const char = chars[i]!
    let key: string
    if (isDigit(char)) key = `d${digitIndex++}`
    else if (digitIndex === 0) key = `suffix-${chars.length - i}-${char}`
    else if (i < firstDigit || firstDigit === -1) key = `prefix-${i}-${char}`
    else key = `sep-${digitIndex}-${char}`
    glyphs.unshift({ key, char, digit: isDigit(char) ? Number(char) : null })
  }
  return glyphs
}

/**
 * An odometer-style number: every digit is a column that rolls to its new value,
 * and columns slide in or out when the number gains or loses places.
 */
export function NumberTicker({
  value,
  from,
  delay = 0,
  format,
  locales = "en-US",
  className,
  ref,
  ...props
}: NumberTickerProps) {
  const id = React.useId()
  const rootRef = React.useRef<HTMLSpanElement>(null)
  React.useImperativeHandle(ref, () => rootRef.current!, [])
  const inView = useInView(rootRef, { once: true, margin: "0px 0px -10% 0px" })
  const reduce = useReducedMotion() ?? false
  const [started, setStarted] = React.useState(from === undefined)

  React.useEffect(() => {
    if (started || !inView) return
    const timer = window.setTimeout(() => setStarted(true), delay * 1000)
    return () => window.clearTimeout(timer)
  }, [started, inView, delay])

  const formatKey = JSON.stringify(format ?? {})
  const formatter = React.useMemo(
    () => new Intl.NumberFormat(locales, format),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locales, formatKey]
  )
  const shown = started ? value : (from ?? value)

  // A browser may write a figure another way than the server did: with another symbol, or one more.
  // React has to find the columns that are on the page, so they keep the server's text until the
  // figure changes. While React hydrates, the current figure is the server's.
  const figure = `${shown} ${locales} ${formatKey}`
  const [served, setServed] = React.useState(() => servedFigure(id))
  const current = React.useSyncExternalStore(
    subscribeNothing,
    () => figure,
    () => served?.figure ?? figure
  )
  if (served && served.figure !== current) setServed(null)
  // A true minus is as wide as the plus, and is read out as minus.
  const write = (number: number) => formatter.format(number).replace("-", "−")
  // What the figure is, for screen readers, crawlers and browsers without JavaScript, and what it
  // shows on the way there.
  const text = served?.text ?? write(value)
  const rolled = served?.shown ?? write(shown)
  const glyphs = toGlyphs(rolled)

  // The glyphs are flex items, which right-to-left text would lay out from the right, reversing the
  // figure. dir="ltr" keeps them in order and isolates the figure from the words around it.
  return (
    <span
      ref={rootRef}
      data-slot="number-ticker"
      dir="ltr"
      className={cn("inline-flex tabular-nums", className)}
      {...props}
    >
      <span id={id} data-figure={figure} data-shown={rolled} className="sr-only noscript:not-sr-only">
        {text}
      </span>
      <span aria-hidden className="inline-flex noscript:hidden">
        {/* Columns that exist on first render sit still, digits included, because initial={false}
            reaches every motion element inside. Columns added later roll up from 0. */}
        <AnimatePresence initial={false}>
          {glyphs.map((glyph) => (
            <motion.span
              key={glyph.key}
              className="relative inline-block overflow-hidden"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
            >
              {/* Visual glyphs are drawn with CSS `content`, so the element's text stays the
                  formatted number alone: clean for copy and paste, crawlers and AI readers. */}
              {glyph.digit === null ? (
                <span data-glyph={glyph.char} className="inline-block before:content-[attr(data-glyph)]" />
              ) : (
                <>
                  {/* Sizes the window to exactly one digit. */}
                  <span className="invisible inline-block before:content-['0']" />
                  <motion.span
                    className="absolute inset-x-0 top-0 flex flex-col"
                    initial={reduce ? false : { y: "0%" }}
                    animate={{ y: `${-glyph.digit * 10}%` }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 120, damping: 20, mass: 0.9 }
                    }
                  >
                    {DIGITS.map((d) => (
                      <span key={d} data-glyph={d} className="before:content-[attr(data-glyph)]" />
                    ))}
                  </motion.span>
                </>
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  )
}
