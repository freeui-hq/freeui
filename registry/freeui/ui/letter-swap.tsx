import * as React from "react"

import { cn } from "@/lib/utils"

export interface LetterSwapProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Plain text: a button label, a link, a menu item. */
  children: string
  /** Milliseconds between one letter and the next. */
  stagger?: number
  /** Milliseconds each letter takes. */
  duration?: number
}

// Hover (on a device that has it) or keyboard focus on the nearest link, button or menu item, or on
// the text itself, sends every letter up and its copy in from below. React 19 hoists this <style>
// into <head> once, however many swaps render.
const trigger = `:is(a,button,summary,label,[role=button],[role=link],[role=menuitem],[role=tab],[data-letter-swap-trigger])`
const css = `[data-fui-swap]{transition:translate var(--fui-swap-duration) cubic-bezier(.22,1,.36,1);transition-delay:calc(var(--fui-swap-i) * var(--fui-swap-stagger))}@media (hover:hover){${trigger}:hover [data-slot=letter-swap] [data-fui-swap],[data-slot=letter-swap]:hover [data-fui-swap]{translate:0 -100%}}${trigger}:focus-visible [data-slot=letter-swap] [data-fui-swap]{translate:0 -100%}@media (prefers-reduced-motion:reduce){[data-fui-swap]{transition:none}}`

/**
 * Text for buttons, links and navigation: on hover or focus, each letter slides up and a copy takes
 * its place from below, one letter after another. Pure CSS; the copy is drawn, not read out.
 */
export function LetterSwap({ children, stagger = 18, duration = 420, className, style, ...props }: LetterSwapProps) {
  // Letters stay grouped per word, so a long label wraps between words, never inside one.
  const words = children.split(/(\s+)/).filter(Boolean)
  const starts = words.map((_, w) => words.slice(0, w).reduce((n, word) => n + (/^\s+$/.test(word) ? 0 : Array.from(word).length), 0))

  return (
    <span
      data-slot="letter-swap"
      className={cn("inline", className)}
      style={
        {
          "--fui-swap-stagger": `${stagger}ms`,
          "--fui-swap-duration": `${duration}ms`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <span className="sr-only">{children}</span>
      {/* Letters are drawn with CSS content, so copying the text gives it once, without the copies. */}
      <span aria-hidden>
        {words.map((word, w) =>
          /^\s+$/.test(word) ? (
            word
          ) : (
            <span key={w} className="inline-block whitespace-nowrap">
              {Array.from(word).map((char, c) => (
                // clip-path, unlike overflow, keeps each letter on the line's baseline.
                <span key={c} className="inline-block [clip-path:inset(0_-0.1em)]">
                  <span
                    data-fui-swap
                    data-char={char}
                    style={{ "--fui-swap-i": starts[w]! + c } as React.CSSProperties}
                    className="relative block before:content-[attr(data-char)] after:absolute after:top-full after:left-0 after:content-[attr(data-char)]"
                  />
                </span>
              ))}
            </span>
          )
        )}
      </span>
      <style href="fui-letter-swap" precedence="default">
        {css}
      </style>
    </span>
  )
}
