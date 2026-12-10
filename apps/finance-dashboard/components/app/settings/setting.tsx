"use client"

import * as React from "react"

import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** One thing that can be set: what it is, and the control for it at the end of the line. */
export function Setting({
  label,
  description,
  className,
  children,
}: {
  label: React.ReactNode
  description?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-4 first:border-t-0 first:pt-0",
        className
      )}
    >
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-sm font-medium">{label}</p>
        {description ? <p className="mt-0.5 text-sm text-pretty text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </div>
  )
}

/** One that is on or off. Its words work the switch too. */
export function SwitchSetting({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const id = React.useId()
  return (
    <label className="flex items-start justify-between gap-6 border-t pt-4 first:border-t-0 first:pt-0">
      <span className="min-w-0">
        <span id={`${id}-label`} className="block text-sm font-medium">
          {label}
        </span>
        <span id={`${id}-description`} className="mt-0.5 block text-sm text-pretty text-muted-foreground">
          {description}
        </span>
      </span>
      <Switch
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        className="mt-0.5"
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
    </label>
  )
}
