"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface AnimatedCheckboxProps extends Omit<React.ComponentProps<"input">, "type" | "children"> {
  /** What it is about. Pressing it presses the box. */
  label: React.ReactNode
  /** A quieter line under the label. It turns the colour of an error when the box is invalid. */
  description?: React.ReactNode
  /** Neither checked nor not, such as all of a list that is only checked in part. Shows a dash. */
  indeterminate?: boolean
  /** Draws a line through the label once it is checked, for a list of things to do. */
  strike?: boolean
  onCheckedChange?: (checked: boolean) => void
}

/**
 * A checkbox whose tick draws itself. It is a real one, and what is drawn follows its state in CSS,
 * so it works in a form, with reset and without JavaScript.
 */
export function AnimatedCheckbox({
  label,
  description,
  indeterminate = false,
  strike = false,
  onCheckedChange,
  onChange,
  className,
  ref,
  "aria-describedby": describedBy,
  ...props
}: AnimatedCheckboxProps) {
  const id = React.useId()
  const inputRef = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => inputRef.current!)

  // HTML has no attribute for it, and a press takes it away, so it is set again each time.
  React.useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  })

  return (
    <label
      data-slot="animated-checkbox"
      className={cn(
        "group/checkbox flex items-start gap-3 text-sm select-none has-disabled:opacity-50 pointer-coarse:py-3",
        className
      )}
    >
      <span className="relative my-px grid size-4.5 shrink-0 place-items-center transition-[scale] duration-150 group-active/checkbox:scale-90 group-has-disabled/checkbox:scale-100 motion-reduce:transition-none">
        <input
          ref={inputRef}
          type="checkbox"
          aria-labelledby={`${id}-label`}
          aria-describedby={[describedBy, description && `${id}-description`].filter(Boolean).join(" ") || undefined}
          // Until there is JavaScript to say so.
          data-indeterminate={indeterminate || undefined}
          {...props}
          onChange={(event) => {
            onChange?.(event)
            onCheckedChange?.(event.currentTarget.checked)
            event.currentTarget.indeterminate = indeterminate
          }}
          className={cn(
            "peer size-full appearance-none forced-colors:appearance-auto rounded-[min(var(--radius),0.375rem)] border border-muted-foreground/40 bg-background shadow-xs transition-[background-color,border-color,box-shadow] duration-150 outline-none motion-reduce:transition-none",
            "checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
            "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
            "aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 user-invalid:border-destructive user-invalid:ring-[3px] user-invalid:ring-destructive/20"
          )}
        />
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          // How much of each is still to be drawn.
          className="pointer-events-none absolute size-3.5 text-primary-foreground forced-colors:hidden [--dash:1.1] [--tick:1.1] *:transition-[stroke-dashoffset] *:duration-200 *:ease-[cubic-bezier(0.22,1,0.36,1)] *:[stroke-dasharray:1_2] peer-checked:[--tick:0] peer-indeterminate:[--dash:0] peer-indeterminate:[--tick:1.1] peer-[[data-indeterminate]:not(:checked)]:[--dash:0] motion-reduce:*:transition-none"
        >
          <path d="m3.5 8.5 3 3 6-7" pathLength={1} style={{ strokeDashoffset: "var(--tick)" }} />
          <path d="M4 8h8" pathLength={1} style={{ strokeDashoffset: "var(--dash)" }} />
        </svg>
      </span>
      <span className="min-w-0 flex-1 break-words">
        <span id={`${id}-label`} className={cn("block", description && "font-medium")}>
          <span
            className={cn(
              strike &&
                // A background rather than a line through the text, as it can grow, from line to line too.
                "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_55%] bg-no-repeat transition-[background-size,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-has-checked/checkbox:bg-[length:100%_1px] group-has-checked/checkbox:text-muted-foreground group-has-checked/checkbox:delay-75 motion-reduce:transition-none rtl:bg-[position:100%_55%]"
            )}
          >
            {label}
          </span>
        </span>
        {description ? (
          <span
            id={`${id}-description`}
            className="block text-pretty text-muted-foreground group-has-aria-invalid/checkbox:text-destructive group-has-user-invalid/checkbox:text-destructive"
          >
            {description}
          </span>
        ) : null}
      </span>
    </label>
  )
}
