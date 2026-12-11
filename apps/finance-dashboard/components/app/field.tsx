import * as React from "react"

import { Amount } from "@/components/app/amount"
import { Label } from "@/components/ui/label"
import { currencySymbol, formatMoney, isSymbolLast, readAmounts, writeAmount } from "@/lib/format"
import { cn } from "@/lib/utils"

/** What a control inside a Field needs, so its label, hint and error belong to it. */
export type FieldControl = { id: string; "aria-describedby": string | undefined; "aria-invalid": true | undefined }

/** A form control with its label above, and a hint or what is wrong below. */
export function Field({
  label,
  hint,
  error,
  className,
  children,
}: {
  label: React.ReactNode
  hint?: React.ReactNode
  error?: React.ReactNode
  className?: string
  children: (control: FieldControl) => React.ReactNode
}) {
  const id = React.useId()
  const note = error ?? hint
  return (
    <div data-slot="field" className={cn("flex min-w-0 flex-col gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        "aria-describedby": note ? `${id}-note` : undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {note ? (
        <p id={`${id}-note`} className={cn("text-xs", error ? "font-medium text-destructive" : "text-muted-foreground")}>
          {note}
        </p>
      ) : null}
    </div>
  )
}

/** An amount of money, with the currency's symbol where the locale puts it. */
export function AmountInput({
  symbol = currencySymbol,
  compact = false,
  className,
  ...props
}: React.ComponentProps<"input"> & {
  symbol?: string
  /** The size of the other controls, for an amount that is not what the form is about. */
  compact?: boolean
}) {
  const edge = compact ? "0.625rem" : "0.875rem"
  // As wide as it is long: "$" or "CHF".
  const room = `calc(${edge} + ${symbol.length}ch + 0.375rem)`
  return (
    <div className="relative">
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 flex items-center text-muted-foreground",
          compact ? "text-base md:text-sm" : "text-xl font-medium"
        )}
        style={isSymbolLast ? { insetInlineEnd: edge } : { insetInlineStart: edge }}
      >
        {symbol}
      </span>
      <input
        data-slot="input"
        inputMode="decimal"
        autoComplete="off"
        placeholder={writeAmount(0)}
        style={{ paddingInlineStart: isSymbolLast ? edge : room, paddingInlineEnd: isSymbolLast ? room : edge }}
        className={cn(
          "w-full min-w-0 border border-input bg-transparent tabular-nums outline-none placeholder:text-muted-foreground",
          compact ? "rounded-lg text-base md:text-sm" : "h-13 rounded-xl text-2xl font-semibold tracking-tight",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30",
          className
        )}
        {...props}
      />
    </div>
  )
}

/** Asks which of the things an amount could mean is meant. Nothing, when it could only mean one. */
export function WhichAmount({ text, onChoose }: { text: string; onChoose: (text: string) => void }) {
  const [one, other] = readAmounts(text)
  if (other === undefined) return null
  // Whichever it is, it is still below zero.
  const minus = /^\s*[-−]/.test(text) ? "-" : ""
  const choice = (amount: number) => (
    <button
      type="button"
      onClick={(event) => {
        // It goes away with the question, so the focus goes on to what it answers.
        event.currentTarget.closest("[data-slot=field]")?.querySelector("input")?.focus()
        onChoose(minus + writeAmount(amount))
      }}
      className="rounded-sm underline underline-offset-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Amount>{formatMoney(amount)}</Amount>
    </button>
  )
  return (
    <>
      Is that {choice(one)} or <span className="whitespace-nowrap">{choice(other)}?</span>
    </>
  )
}

/** A field for an amount. When what was typed could mean two things, what is wrong is a question. */
export function AmountField({
  label,
  hint,
  error,
  className,
  value,
  onChange,
  ...props
}: Pick<React.ComponentProps<typeof Field>, "label" | "hint" | "error" | "className"> &
  Omit<React.ComponentProps<typeof AmountInput>, "value" | "onChange"> & {
    value: string
    onChange: (text: string) => void
  }) {
  const isUnclear = readAmounts(value).length > 1
  return (
    <Field
      label={label}
      hint={hint}
      error={error && isUnclear ? <WhichAmount text={value} onChoose={onChange} /> : error}
      className={className}
    >
      {(control) => (
        <AmountInput {...control} {...props} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </Field>
  )
}
