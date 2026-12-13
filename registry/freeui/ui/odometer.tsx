"use client"

import * as React from "react"
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface OdometerProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The number to show. Change it and every wheel turns forward (or back) to it. */
  value: number
  /**
   * Intl.NumberFormat options, e.g. { minimumIntegerDigits: 6 } for a meter with leading zeros.
   * Digits are always 0 to 9, because the wheels carry them.
   */
  format?: Intl.NumberFormatOptions
  /** Locale for separators, symbols and grouping. */
  locales?: Intl.LocalesArgument
  /** plain: digits in the text. cells: each digit in its own window, like a meter. */
  variant?: "plain" | "cells"
  /** Seconds a change takes. Wheels that turn further move faster, so all of them land together. */
  duration?: number
}

const EASE = [0.22, 1, 0.36, 1] as const
// 0 to 9, then 0 again, so the wheel can pass from 9 to 0 without a jump.
const STRIP = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]

const mod10 = (n: number) => ((n % 10) + 10) % 10

/**
 * How far a wheel turns for a change of `delta` steps. Short changes turn the whole way, like a real
 * counter. Long ones turn once round and then on to the new digit, rather than spinning for seconds.
 */
function turns(delta: number) {
  if (Math.abs(delta) <= 20) return delta
  return Math.sign(delta) * (10 + mod10(Math.abs(delta)))
}

type Glyph = { key: string; char: string; position: number | null }

/**
 * Key glyphs by place, counted from the right, so the ones wheel stays the ones wheel when the
 * number grows a digit. Each digit's wheel position is the number made of it and every digit to its
 * left: the tens wheel of 1,284 stands at 128, so going to 1,302 turns it 2 steps, not 8 back.
 */
const subscribeNothing = () => () => {}

/** The figure on the page and its text, read from the server's HTML while React hydrates it. */
function servedFigure(id: string) {
  if (typeof document === "undefined") return null
  const element = document.getElementById(id)
  return element && { figure: element.dataset.figure, text: element.dataset.text }
}

function toGlyphs(text: string): Glyph[] {
  const chars = Array.from(text)
  const digits = chars.filter((c) => c >= "0" && c <= "9").join("")
  let place = 0
  const glyphs: Glyph[] = []
  for (let i = chars.length - 1; i >= 0; i--) {
    const char = chars[i]!
    if (char >= "0" && char <= "9") {
      const prefix = digits.slice(0, digits.length - place)
      glyphs.unshift({ key: `d${place}`, char, position: Number(prefix) })
      place++
    } else {
      const role = place === 0 ? "suffix" : place === digits.length ? "prefix" : "sep"
      glyphs.unshift({ key: `${role}-${place}-${chars.length - i}-${char}`, char, position: null })
    }
  }
  return glyphs
}

function Wheel({ position, duration, reduce }: { position: number; duration: number; reduce: boolean }) {
  // The wheel's own count only ever moves by `turns`, so it can pass 9 → 0 forward, and its last
  // digit always matches the number.
  const [last, setLast] = React.useState(position)
  const [target, setTarget] = React.useState(position)
  if (position !== last) {
    setLast(position)
    setTarget(target + turns(position - last))
  }

  const count = useMotionValue(target)
  const y = useTransform(count, (v) => `${(-mod10(v) / STRIP.length) * 100}%`)

  React.useEffect(() => {
    const controls = animate(count, target, reduce ? { duration: 0 } : { duration, ease: EASE })
    return () => controls.stop()
  }, [count, target, duration, reduce])

  return (
    <>
      {/* Sizes the window to exactly one digit. */}
      <span className="invisible inline-block before:content-['0']" />
      <motion.span className="absolute inset-x-0 top-0 flex flex-col items-center" style={{ y }}>
        {STRIP.map((d, i) => (
          <span key={i} data-glyph={d} className="before:content-[attr(data-glyph)]" />
        ))}
      </motion.span>
    </>
  )
}

/**
 * A number whose digits turn like the wheels of a mechanical counter: each wheel rolls forward
 * through the digits in between, and carries into the next wheel as it passes 9.
 */
export function Odometer({
  value,
  format,
  locales = "en-US",
  variant = "plain",
  duration = 0.9,
  className,
  ...props
}: OdometerProps) {
  const reduce = useReducedMotion() ?? false
  const formatKey = JSON.stringify(format ?? {})
  const formatter = React.useMemo(
    () => new Intl.NumberFormat(locales, { ...format, numberingSystem: "latn" }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locales, formatKey]
  )
  // A browser may write a number another way than the server did, with another symbol or one more.
  // React has to find the wheels that are on the page, so they keep the server's text until the
  // value changes. While React hydrates, the current figure is the server's.
  const id = React.useId()
  const figure = `${value} ${String(locales)} ${formatKey}`
  const [served, setServed] = React.useState(() => servedFigure(id))
  const current = React.useSyncExternalStore(
    subscribeNothing,
    () => figure,
    () => served?.figure ?? figure
  )
  if (served && served.figure !== current) setServed(null)
  // A true minus is as wide as the plus, and is read out as minus.
  const text = served?.text ?? formatter.format(value).replace("-", "−")
  const glyphs = toGlyphs(text)
  const cells = variant === "cells"

  // Glyphs are flex items, which right-to-left text would lay out from the right, reversing the
  // figure. dir="ltr" keeps them in order and isolates the figure from the words around it.
  return (
    <span
      id={id}
      data-figure={figure}
      data-text={text}
      data-slot="odometer"
      dir="ltr"
      className={cn("inline-flex tabular-nums", cells && "gap-[0.08em]", className)}
      {...props}
    >
      <span className="sr-only noscript:not-sr-only">{text}</span>
      <span aria-hidden className={cn("inline-flex noscript:hidden", cells && "gap-[0.08em]")}>
        {/* Wheels that exist on the first render sit still; places added later open from no width. */}
        <AnimatePresence initial={false}>
          {glyphs.map((glyph) => (
            <motion.span
              key={glyph.key}
              className={cn(
                "relative inline-block",
                // clip-path, unlike overflow, keeps the digits on the baseline of the text around them.
                glyph.position !== null &&
                  (cells
                    ? "rounded-[0.12em] bg-muted px-[0.08em] shadow-[inset_0_0_0_1px_var(--border)] [clip-path:inset(0_round_0.12em)]"
                    : "[clip-path:inset(0_-0.05em)]")
              )}
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE }}
            >
              {glyph.position === null ? (
                <span data-glyph={glyph.char} className="inline-block whitespace-pre before:content-[attr(data-glyph)]" />
              ) : (
                <Wheel position={glyph.position} duration={duration} reduce={reduce} />
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  )
}
