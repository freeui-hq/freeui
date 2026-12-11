"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

// The caret's blink ships with the component; React 19 hoists this <style> into <head> once.
const css = `@keyframes fui-otp-caret{50%{opacity:0}}[data-fui-otp-caret]{animation:fui-otp-caret 1s steps(1) infinite}@media (prefers-reduced-motion:reduce){[data-fui-otp-caret]{animation:none}}`

/** Per mode: the characters it accepts, as a regex class, and the keyboard phones should show. */
const MODES = {
  numeric: { chars: "0-9", inputMode: "numeric", autoCapitalize: "off" },
  alphanumeric: { chars: "A-Za-z0-9", inputMode: "text", autoCapitalize: "characters" },
} as const

export type OtpFieldMode = keyof typeof MODES

/** The input's selection as [start, end). Equal ends are a caret. */
type Span = [start: number, end: number]

const POP = { type: "spring", stiffness: 400, damping: 28 } as const

export interface OtpFieldProps extends Omit<
  React.ComponentProps<"input">,
  | "value"
  | "defaultValue"
  | "onChange"
  | "type"
  | "inputMode"
  | "maxLength"
  | "minLength"
  | "pattern"
  | "placeholder"
  | "size"
  | "children"
> {
  /** How many characters the code has. */
  length?: number
  /** Controlled value. */
  value?: string
  /** Initial value when uncontrolled. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called with the code when the last slot fills, whether typed, pasted or autofilled. */
  onComplete?: (code: string) => void
  /** Characters outside the mode are dropped. */
  mode?: OtpFieldMode
  /** Destructive rings, and a short shake when it turns true. */
  invalid?: boolean
}

/**
 * Moves the input's selection to where the next key should land and returns it. A caret inside
 * the code selects the character after it, so typing replaces that one; a caret after a full code
 * selects the last character.
 */
function settle(input: HTMLInputElement, length: number): Span {
  const start = input.selectionStart ?? 0
  const end = input.selectionEnd ?? start
  const filled = input.value.length
  let span: Span = [start, end]
  if (start === end && start < filled) span = [start, start + 1]
  else if (start === end && filled >= length) span = [length - 1, length]
  if (span[0] !== start || span[1] !== end) input.setSelectionRange(...span)
  return span
}

/**
 * Where the next key lands: the caret a deletion left between characters, or the settled slot. A
 * caret that has moved since no longer counts.
 */
function place(
  input: HTMLInputElement,
  between: React.RefObject<number | null>,
  length: number
): Span {
  const at = between.current
  if (at !== null && input.selectionStart === at && input.selectionEnd === at) return [at, at]
  between.current = null
  return settle(input, length)
}

/**
 * A one-time code field. One real input lies transparent over a row of slots, so paste, SMS
 * autofill, Backspace and every input method work natively. Characters pop into their slots, the
 * active slot carries a ring and a blinking caret, and an invalid code shakes.
 */
export function OtpField({
  length = 6,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  mode = "numeric",
  invalid = false,
  "aria-label": ariaLabel = "Verification code",
  className,
  style,
  onKeyDown,
  onPaste,
  onSelect,
  onClick,
  onFocus,
  onBlur,
  ...props
}: OtpFieldProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal
  // The input's selection mirrored onto the slots; null while the field does not have focus.
  const [span, setSpan] = React.useState<Span | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { chars, inputMode, autoCapitalize } = MODES[mode]
  const keep = (text: string) => text.replace(new RegExp(`[^${chars}]`, "g"), "")
  // After a deletion the caret stays between characters until the next move, so typing inserts
  // there rather than overwriting the character that slid into the slot.
  const between = React.useRef<number | null>(null)

  // Typing, paste, autofill and the parent all change the value; once it is in the DOM, read
  // the caret again.
  React.useLayoutEffect(() => {
    const input = rootRef.current?.querySelector("input")
    if (input && input === document.activeElement) setSpan(place(input, between, length))
  }, [value, length])

  function commit(next: string) {
    if (next === value) return
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
    if (next.length === length) onComplete?.(next)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.metaKey || event.ctrlKey) return
    const input = event.currentTarget
    // Stop a character the mode does not accept before it lands, so a selected slot keeps its own.
    if (event.key.length === 1 && !keep(event.key)) {
      event.preventDefault()
      return
    }
    // From a selected slot the native ArrowLeft only collapses onto it; step to the slot before.
    if (event.key !== "ArrowLeft" || event.shiftKey) return
    if (input.selectionStart === input.selectionEnd) return
    event.preventDefault()
    const at = Math.max(0, (input.selectionStart ?? 0) - 1)
    between.current = null
    input.setSelectionRange(at, at)
    setSpan(settle(input, length))
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    onPaste?.(event)
    if (event.defaultPrevented) return
    // Codes are often copied with spaces, dashes or words around them, and maxLength would cut the
    // text before those could be dropped, so the paste is applied here.
    event.preventDefault()
    const pasted = keep(event.clipboardData.getData("text"))
    if (!pasted) return
    const input = event.currentTarget
    // A whole code replaces what is there; a shorter paste fills slots from the caret on.
    const start = pasted.length >= length ? 0 : (input.selectionStart ?? value.length)
    const end = Math.max(input.selectionEnd ?? value.length, start + pasted.length)
    commit((value.slice(0, start) + pasted + value.slice(end)).slice(0, length))
  }

  function handleClick(event: React.MouseEvent<HTMLInputElement>) {
    onClick?.(event)
    // A single click picks the slot under the pointer; a double click keeps the native select-all.
    if (event.detail !== 1) return
    const input = event.currentTarget
    const box = input.getBoundingClientRect()
    const slot = Math.floor(((event.clientX - box.left) / box.width) * length)
    const at = Math.max(0, Math.min(slot, input.value.length))
    const pick = () => {
      between.current = null
      input.setSelectionRange(at, at)
      setSpan(settle(input, length))
    }
    pick()
    // Safari places its own caret after the click when the press lands in the current selection,
    // so pick the slot again once it has, unless typing has already moved on.
    const typed = input.value
    requestAnimationFrame(() => {
      if (document.activeElement === input && input.value === typed) pick()
    })
  }

  const [start, end] = span ?? [-1, -1]

  return (
    <motion.div
      ref={rootRef}
      data-slot="otp-field"
      data-invalid={invalid || undefined}
      animate={invalid && !reduce ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className={cn("relative inline-flex max-w-full gap-2 has-disabled:opacity-50", className)}
      style={style}
    >
      {Array.from({ length }, (_, index) => {
        const char = value[index]
        const active = index === start || (index > start && index < end)
        return (
          <div
            key={index}
            aria-hidden
            data-slot="otp-field-slot"
            data-active={active || undefined}
            className={cn(
              "bg-background relative flex h-12 w-11 min-w-0 items-center justify-center rounded-lg border text-xl font-medium tabular-nums shadow-xs transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none",
              active && "border-ring ring-ring/50 ring-[3px]",
              invalid && "border-destructive ring-destructive/20 dark:ring-destructive/40"
            )}
          >
            <AnimatePresence initial={false}>
              {char ? (
                <motion.span
                  key={char}
                  className="absolute inset-0 flex items-center justify-center"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.5, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={reduce ? { duration: 0.12 } : POP}
                >
                  {char}
                </motion.span>
              ) : null}
            </AnimatePresence>
            {active && start === end ? (
              // Before a character, the caret sits at the slot's left edge: typing inserts there.
              <span
                data-fui-otp-caret
                className={cn("bg-foreground h-[1.1em] w-0.5 rounded-full", char && "absolute top-1/2 left-1 -translate-y-1/2")}
              />
            ) : null}
          </div>
        )
      })}
      <input
        type="text"
        inputMode={inputMode}
        autoComplete="one-time-code"
        autoCapitalize={autoCapitalize}
        autoCorrect="off"
        spellCheck={false}
        maxLength={length}
        pattern={`[${chars}]{${length}}`}
        aria-invalid={invalid || undefined}
        {...props}
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => {
          const deleted = (event.nativeEvent as InputEvent).inputType?.startsWith("delete")
          between.current = deleted ? event.target.selectionStart : null
          commit(keep(event.target.value).slice(0, length))
        }}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onSelect={(event) => {
          onSelect?.(event)
          setSpan(place(event.currentTarget, between, length))
        }}
        onClick={handleClick}
        onFocus={(event) => {
          onFocus?.(event)
          setSpan(place(event.currentTarget, between, length))
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setSpan(null)
        }}
        className="absolute inset-0 size-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
      />
      <style href="fui-otp-field" precedence="default">
        {css}
      </style>
    </motion.div>
  )
}
