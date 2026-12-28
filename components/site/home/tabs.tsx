"use client"

import { cn } from "@/lib/utils"

export type Tab = { id: string; label: string }

/** One of a few, in a pill. Scrolls sideways where they do not fit. */
export function Tabs({ label, items, value, onChange, className }: { label: string; items: Tab[]; value: string; onChange: (value: string) => void; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full bg-muted p-1 [scrollbar-width:none] dark:bg-tray", className)}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === value}
          onClick={() => onChange(item.id)}
          className="h-9 shrink-0 cursor-pointer rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-lift dark:aria-pressed:bg-accent"
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
