import * as React from "react"

import { Label } from "@/components/ui/label"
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
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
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

/** The symbol and where it goes come from the currency, so amounts read the same as everywhere else. */
export function AmountInput({
  symbol,
  compact = false,
  className,
  ...props
}: React.ComponentProps<"input"> & {
  symbol: string
  /** The size of the other controls, for an amount that is not what the form is about. */
  compact?: boolean
}) {
  return (
    <div className="relative">
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 flex items-center text-muted-foreground",
          compact ? "start-2.5 text-base md:text-sm" : "start-3.5 text-xl font-medium"
        )}
      >
        {symbol}
      </span>
      <input
        inputMode="decimal"
        autoComplete="off"
        placeholder="0.00"
        className={cn(
          "w-full min-w-0 border border-input bg-transparent tabular-nums outline-none placeholder:text-muted-foreground/60",
          compact ? "h-9 rounded-lg ps-6 pe-2.5 text-base md:text-sm" : "h-13 rounded-xl ps-9 pe-3.5 text-2xl font-semibold tracking-tight",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30",
          className
        )}
        {...props}
      />
    </div>
  )
}
