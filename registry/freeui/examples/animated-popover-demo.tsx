"use client"

import * as React from "react"

import { AnimatedPopover } from "@/registry/freeui/ui/animated-popover"

const TIMES = ["Tomorrow at 9:00", "Friday at 12:30", "Monday at 9:00"]

const button =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3.5 text-sm font-medium shadow-xs outline-none transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"

export default function AnimatedPopoverDemo() {
  const [time, setTime] = React.useState(TIMES[0])
  return (
    <AnimatedPopover
      label="When to publish"
      align="center"
      className="w-64 p-2"
      trigger={
        <button type="button" className={button}>
          <span className="font-normal text-muted-foreground">Publish</span> {time}
        </button>
      }
    >
      {(close) => (
        <>
          <p className="px-2.5 pt-1.5 pb-2 text-xs font-medium text-muted-foreground">When to publish</p>
          {TIMES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === time}
              onClick={() => {
                setTime(option)
                close()
              }}
              className="flex h-10 w-full items-center justify-between rounded-lg px-2.5 text-start outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {option}
              {option === time ? (
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 text-primary">
                  <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </button>
          ))}
        </>
      )}
    </AnimatedPopover>
  )
}
