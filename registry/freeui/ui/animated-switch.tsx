"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface AnimatedSwitchProps extends Omit<React.ComponentProps<"input">, "type" | "role" | "size" | "children"> {
  /** What it turns on and off. Pressing it presses the switch. */
  label: React.ReactNode
  /** A quieter line under the label. */
  description?: React.ReactNode
  /** Where the switch is: after the label, as in a list of settings, or before it. */
  side?: "end" | "start"
  size?: "sm" | "md"
  /** The change is being saved: a ring turns in the thumb, and presses do nothing until it ends. */
  pending?: boolean
  onCheckedChange?: (checked: boolean) => void
}

// How far the thumb goes, and how much longer it gets while it is pressed.
const SIZES = {
  sm: { track: "h-5 w-8 [--go:0.75rem] [--stretch:0.1875rem] [--thumb:1rem]", ring: "size-2.5 border-[1.5px]" },
  md: { track: "h-6 w-10 [--go:1rem] [--stretch:0.25rem] [--thumb:1.25rem]", ring: "size-3 border-2" },
}

/**
 * A switch for a setting that takes effect at once. While it is pressed the thumb stretches toward
 * where it is going, then it slides there. It is a real checkbox, moved by its own state in CSS.
 */
export function AnimatedSwitch({
  label,
  description,
  side = "end",
  size = "md",
  pending = false,
  onCheckedChange,
  onChange,
  onClickCapture,
  className,
  "aria-describedby": describedBy,
  ...props
}: AnimatedSwitchProps) {
  const id = React.useId()
  const { track, ring } = SIZES[size]

  return (
    <label
      data-slot="animated-switch"
      data-pending={pending || undefined}
      className={cn(
        "group/switch flex items-center gap-4 text-sm select-none has-disabled:opacity-50 data-pending:cursor-progress pointer-coarse:min-h-11",
        side === "start" && "flex-row-reverse gap-3",
        className
      )}
    >
      <span className="min-w-0 flex-1 break-words">
        <span id={`${id}-label`} className="block font-medium">
          {label}
        </span>
        {description ? (
          <span id={`${id}-description`} className="block text-pretty text-muted-foreground">
            {description}
          </span>
        ) : null}
      </span>
      <span
        className={cn(
          "relative shrink-0 group-has-disabled/switch:[--stretch:0rem] group-data-pending/switch:[--stretch:0rem] motion-reduce:[--stretch:0rem]",
          track
        )}
      >
        <input
          type="checkbox"
          role="switch"
          aria-labelledby={`${id}-label`}
          aria-describedby={[describedBy, description && `${id}-description`].filter(Boolean).join(" ") || undefined}
          aria-busy={pending || undefined}
          aria-disabled={pending || undefined}
          {...props}
          onChange={(event) => {
            onChange?.(event)
            onCheckedChange?.(event.currentTarget.checked)
          }}
          // Stopped here, on its way in, the press changes nothing and nobody hears of it.
          onClickCapture={(event) => {
            onClickCapture?.(event)
            if (!pending) return
            event.preventDefault()
            event.stopPropagation()
          }}
          className="peer size-full cursor-[inherit] appearance-none forced-colors:appearance-auto rounded-full bg-muted-foreground/30 transition-colors duration-200 outline-none checked:bg-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 motion-reduce:transition-none"
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute start-0.5 top-0.5 grid forced-colors:hidden h-(--thumb) w-(--thumb) place-items-center rounded-full bg-background shadow-sm peer-checked:bg-primary-foreground dark:bg-foreground dark:peer-checked:bg-primary-foreground",
            "transition-[translate,width] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
            "peer-checked:translate-x-(--go) rtl:peer-checked:-translate-x-(--go)",
            "group-active/switch:w-[calc(var(--thumb)+var(--stretch))] group-active/switch:peer-checked:translate-x-[calc(var(--go)-var(--stretch))] rtl:group-active/switch:peer-checked:-translate-x-[calc(var(--go)-var(--stretch))]"
          )}
        >
          {pending ? (
            <span
              className={cn(
                "animate-spin rounded-full border-muted-foreground/30 border-t-muted-foreground motion-reduce:animate-none",
                ring
              )}
            />
          ) : null}
        </span>
      </span>
    </label>
  )
}
